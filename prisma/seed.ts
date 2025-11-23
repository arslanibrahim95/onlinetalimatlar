import { PrismaClient } from "@prisma/client";
const prisma = new PrismaClient();

function toSections(rawContent: string) {
  return rawContent
    .split(/\n\s*\n/)
    .map((content, index) => ({
      order: index + 1,
      title: `Bölüm ${index + 1}`,
      content: content.trim(),
    }))
    .filter((section) => section.content.length > 0);
}

async function main() {
  // Create a tenant
  const tenant = await prisma.tenant.create({
    data: {
      name: "Demo Firması",
      slug: "demo-firmasi",
    },
  });

  console.log(`Created tenant: ${tenant.name}`);

  await prisma.instructionSettings.create({
    data: {
      tenantId: tenant.id,
      sectionMode: "auto",
      splitByBullets: true,
      splitByHeadings: true,
      splitByParagraphLength: true,
      paragraphMaxLength: 600,
      sentenceSplitLength: 200,
      riskItemSeparate: true,
      aiSegmentationEnabled: false,
      aiTitleEnabled: true,
      titleMinWords: 3,
      titleMaxWords: 12,
      mandatoryPolicy: "optional",
      mandatoryDepartments: [],
      mandatoryPositions: [],
      mandatoryDueInDays: null,
      recurrenceRule: null,
      reminderSchedule: [],
      acknowledgmentType: "simple",
      otpEnabled: false,
      signatureEnabled: false,
      photoEvidenceEnabled: false,
      versioningMode: "auto",
      changelogEnabled: true,
      qrBranding: { color: "#1f2937", logoUrl: null },
      mobileReaderOptions: { fontScale: 1, theme: "system" },
      allowGuestQrAccess: false,
      archiveAfterDays: 90,
      archiveRetentionDays: 365,
      backupFrequency: "weekly",
      backupTargets: [],
      deletionGraceDays: 30,
    },
  });

  // Create a demo user
  const user = await prisma.user.create({
    data: {
      email: "admin@demo.com",
      password: "demo123", // In production, this should be hashed
      name: "Demo Admin",
      role: "ADMIN",
      tenantId: tenant.id,
    },
  });

  console.log(`Created user: ${user.name}`);

  // Create some departments
  const production = await prisma.department.create({
    data: {
      name: "Üretim",
      tenantId: tenant.id,
    },
  });

  const maintenance = await prisma.department.create({
    data: {
      name: "Bakım",
      tenantId: tenant.id,
    },
  });

  const quality = await prisma.department.create({
    data: {
      name: "Kalite Kontrol",
      tenantId: tenant.id,
    },
  });

  const hr = await prisma.department.create({
    data: {
      name: "İnsan Kaynakları",
      tenantId: tenant.id,
    },
  });

  console.log(`Created 4 departments`);

  // Create some sample instructions backed by raw content/sections
  const forkliftContent =
    "Forklift kullanımında dikkat edilmesi gereken güvenlik kuralları:\n\n1. Operatör belgesi olmadan forklift kullanılmaz\n2. Günlük kontrol listesi doldurulmalı\n3. Hız limiti 5 km/saat ile sınırlıdır";
  const kkdContent =
    "KKD kullanım kuralları:\n\n1. Her çalışan uygun KKD takmalı\n2. Hasarlı ekipman derhal değiştirilmeli\n3. Ayda bir KKD kontrolü yapılmalı";
  const evacuationContent =
    "Yangın ve acil durumda yapılacaklar:\n\n1. Alarmı çalıştır\n2. En yakın çıkışı kullan\n3. Toplanma alanına git";

  await prisma.instruction.create({
    data: {
      title: "Forklift Kullanım Talimatı",
      code: "ISG-TLM-001",
      rawContent: forkliftContent,
      departments: [production.id],
      tenantId: tenant.id,
      sections: {
        create: toSections(forkliftContent),
      },
      questions: {
        create: [
          {
            text: "Forklift kimler tarafından kullanılmalıdır?",
            order: 1,
            options: {
              create: [
                { text: "Sadece belgesi olan operatörler", isCorrect: true },
                { text: "İsteyen herkes", isCorrect: false },
                { text: "Yeni başlayan stajyerler", isCorrect: false },
              ],
            },
          },
          {
            text: "Günlük kontrol listesi ne yapılmalıdır?",
            order: 2,
            options: {
              create: [
                { text: "Doldurulmalı", isCorrect: true },
                { text: "Göz ardı edilmeli", isCorrect: false },
                { text: "Haftada bir bakılmalı", isCorrect: false },
              ],
            },
          },
        ],
      },
    },
  });

  await prisma.instruction.create({
    data: {
      title: "Kişisel Koruyucu Donanım Kullanımı",
      code: "ISG-TLM-002",
      rawContent: kkdContent,
      departments: [production.id, maintenance.id, quality.id, hr.id],
      tenantId: tenant.id,
      sections: {
        create: toSections(kkdContent),
      },
    },
  });

  await prisma.instruction.create({
    data: {
      title: "Acil Durum Tahliye Prosedürü",
      code: "ISG-TLM-003",
      rawContent: evacuationContent,
      departments: [production.id, maintenance.id, quality.id, hr.id],
      tenantId: tenant.id,
      sections: {
        create: toSections(evacuationContent),
      },
    },
  });

  console.log(`Created 3 instructions with parsed sections`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
