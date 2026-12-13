// prisma/seed.ts
import { PrismaClient, Role } from '@prisma/client';
import * as bcrypt from 'bcrypt'; // اگر bcrypt نصب نیست، بعداً نصب می‌کنیم

const prisma = new PrismaClient();

async function main() {
  // هش کردن پسورد
  const hashedPassword = await bcrypt.hash('1234', 10);

  const admin = await prisma.user.upsert({
    where: { nationalId: 'admin' },
    update: {},
    create: {
      nationalId: 'admin',
      name: 'مدیر',
      family: 'سیستم',
      password: hashedPassword,
      role: Role.ADMIN,
    },
  });

  console.log({ admin });
}

main()
  .then(async () => {
    await prisma.$disconnect();
  })
  .catch(async (e) => {
    console.error(e);
    await prisma.$disconnect();
    process.exit(1);
  });