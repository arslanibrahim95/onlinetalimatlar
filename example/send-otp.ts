import "dotenv/config";
import { OztekSmsService } from "../src/lib/otp/oztek-sms";

function generateOtp(length = 6): string {
  return Array.from({ length })
    .map(() => Math.floor(Math.random() * 10))
    .join("");
}

async function main() {
  const sms = new OztekSmsService();
  const otp = generateOtp();
  const response = await sms.sendSingleMessage(`Kodunuz: ${otp}`, ["5517038599"]);
  console.log("OZTEK response:", response);
}

main().catch((error) => {
  console.error("Unable to send OTP:", error);
  process.exit(1);
});
