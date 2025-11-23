import { createLogger } from "../logger";
import type { OztekOneToManyOptions } from "./oztek-sms";

const logger = createLogger("OTP_QUEUE");

type SmsJobData = {
  message: string;
  numbers: string[];
  options?: OztekOneToManyOptions;
};

type Sender = (job: SmsJobData) => Promise<unknown>;

interface QueueConfig {
  concurrency: number;
  rateLimit: number;
  sender: Sender;
}

type BullModule = {
  Queue: any;
  Worker: any;
  QueueEvents: any;
};

const bullmqModule = loadBullModule();

export class OtpQueue {
  private readonly adapter: QueueAdapter;

  constructor(config: QueueConfig) {
    if (bullmqModule && process.env.REDIS_URL) {
      this.adapter = new BullQueueAdapter(config, bullmqModule);
    } else {
      this.adapter = new InMemoryQueueAdapter(config);
    }
  }

  enqueue(job: SmsJobData) {
    return this.adapter.enqueue(job);
  }
}

interface QueueAdapter {
  enqueue(job: SmsJobData): Promise<unknown>;
}

class BullQueueAdapter implements QueueAdapter {
  private readonly queue: any;
  private readonly queueEvents: any;

  constructor(private readonly config: QueueConfig, mod: BullModule) {
    const connection = parseRedisConnection(process.env.REDIS_URL!);
    this.queue = new mod.Queue("otp-sms", {
      connection,
      defaultJobOptions: {
        attempts: 3,
        backoff: { type: "exponential", delay: 1_000 },
      },
      limiter: { max: config.rateLimit, duration: 1_000 },
    });
    const worker = new mod.Worker(
      "otp-sms",
      async (job: any) => {
        logger.info("otp-job-processing", { jobId: job.id });
        return config.sender(job.data);
      },
      {
        concurrency: config.concurrency,
        connection,
      }
    );
    worker.on("ready", () => logger.info("otp-worker-ready", { engine: "bullmq" }));
    worker.on("failed", (job: any, err: Error) => logger.error("otp-job-failed", { jobId: job?.id, error: err.message }));
    this.queueEvents = new mod.QueueEvents("otp-sms", { connection });
    this.queueEvents.on("completed", (evt: any) => logger.info("otp-job-completed", evt));
    this.queueEvents.on("waiting", (evt: any) => logger.info("otp-job-waiting", evt));
  }

  async enqueue(job: SmsJobData) {
    const created = await this.queue.add("send", job);
    logger.info("otp-job-queued", { jobId: created.id });
    return created.waitUntilFinished(this.queueEvents);
  }
}

export class InMemoryQueueAdapter implements QueueAdapter {
  private readonly queue: Array<{ job: SmsJobData; resolve: (value: unknown) => void; reject: (reason?: unknown) => void }> = [];
  private readonly recentTimestamps: number[] = [];
  private active = 0;

  constructor(private readonly config: QueueConfig) {}

  enqueue(job: SmsJobData): Promise<unknown> {
    return new Promise((resolve, reject) => {
      this.queue.push({ job, resolve, reject });
      this.drain();
    });
  }

  private drain() {
    if (!this.queue.length) return;
    if (this.active >= this.config.concurrency) return;
    if (!this.allowRateLimit()) {
      setTimeout(() => this.drain(), 50);
      return;
    }

    const entry = this.queue.shift();
    if (!entry) return;

    this.active += 1;
    this.recentTimestamps.push(Date.now());
    Promise.resolve()
      .then(() => this.config.sender(entry.job))
      .then(entry.resolve)
      .catch(entry.reject)
      .finally(() => {
        this.active -= 1;
        this.cleanup();
        this.drain();
      });
  }

  private allowRateLimit() {
    this.cleanup();
    return this.recentTimestamps.length < this.config.rateLimit;
  }

  private cleanup() {
    const cutoff = Date.now() - 1_000;
    while (this.recentTimestamps.length && this.recentTimestamps[0] < cutoff) {
      this.recentTimestamps.shift();
    }
  }
}

function loadBullModule(): BullModule | null {
  try {
    return require("bullmq");
  } catch {
    logger.warn("bullmq-not-installed", { mode: "in-memory" });
    return null;
  }
}

function parseRedisConnection(url: string) {
  const parsed = new URL(url);
  return {
    host: parsed.hostname,
    port: Number(parsed.port || 6379),
    password: parsed.password || undefined,
    db: Number(parsed.pathname.replace("/", "")) || 0,
  };
}
