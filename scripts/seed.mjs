import { PrismaClient } from "@prisma/client";
import bcrypt from "bcrypt";

const prisma = new PrismaClient();

async function main() {
  let tenant = await prisma.tenant.findFirst();
  
  if (!tenant) {
    tenant = await prisma.tenant.create({
      data: {
        name: "Demo Firma",
        slug: "demo-firma",
      },
    });
    console.log("Created tenant:", tenant.slug);
  } else {
    console.log("Tenant already exists:", tenant.slug);
  }

  // Check if user already exists
  let user = await prisma.user.findFirst();
  if (!user) {
    // Create a demo user for dev bypass
    const hashedPassword = await bcrypt.hash("demo123", 10);
    user = await prisma.user.create({
      data: {
        email: "demo@example.com",
        name: "Demo User",
        password: hashedPassword,
        role: "ADMIN",
        tenantId: tenant.id,
      },
    });
    console.log("Created user:", user.email);
  } else {
    console.log("User already exists:", user.email);
  }

  // Create departments
  const departments = await prisma.department.createMany({
    data: [
      { name: "Üretim", tenantId: tenant.id },
      { name: "Bakım", tenantId: tenant.id },
      { name: "Kalite Kontrol", tenantId: tenant.id },
      { name: "İnsan Kaynakları", tenantId: tenant.id },
    ]
  });

  console.log("Created 4 departments");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });