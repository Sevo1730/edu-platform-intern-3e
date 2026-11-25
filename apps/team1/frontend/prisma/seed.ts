import 'dotenv/config';
import { PrismaClient } from '../src/generated/prisma/client';
import { PrismaPg } from '@prisma/adapter-pg';

const adapter = new PrismaPg({
  connectionString: process.env.DATABASE_URL!,
});

const prisma = new PrismaClient({ adapter });

async function main() {
  // 👤 Хэрэглэгчид
  const user1 = await prisma.user.upsert({
    where: { register: 'AA12345678' },
    update: {},
    create: {
      id: 'test-user-1',
      clerkId: 'clerk-test-user-1',
      register: 'AA12345678',
      password: 'test123',
      username: 'Амина',
      phone: '+97699001111',
    },
  });

  const user2 = await prisma.user.upsert({
    where: { register: 'BB87654321' },
    update: {},
    create: {
      id: 'test-user-2',
      clerkId: 'clerk-test-user-2',
      register: 'BB87654321',
      password: 'test123',
      username: 'Давид',
      phone: '+97699002222',
    },
  });

  console.log('✅ Хэрэглэгчид үүслээ');

  // 📁 Гэрээ
  const contract = await prisma.contract.upsert({
    where: { joinCode: 'TEST001' },
    update: {},
    create: {
      id: 'test-contract-1',
      name: 'Тест гэрээ',
      type: 'SERVICE',
      status: 'DISCUSSION',
      joinCode: 'TEST001',
      createdById: user1.id,
    },
  });

  console.log('✅ Гэрээ үүслээ');

  // 👥 Оролцогчид
  await prisma.contractParticipant.upsert({
    where: {
      contractId_userId: {
        contractId: contract.id,
        userId: user1.id,
      },
    },
    update: {},
    create: {
      contractId: contract.id,
      userId: user1.id,
      role: 'OWNER',
    },
  });

  await prisma.contractParticipant.upsert({
    where: {
      contractId_userId: {
        contractId: contract.id,
        userId: user2.id,
      },
    },
    update: {},
    create: {
      contractId: contract.id,
      userId: user2.id,
      role: 'MEMBER',
    },
  });

  console.log('✅ Оролцогчид үүслээ');

  // 💬 Тест мессежүүд
  await prisma.message.createMany({
    data: [
      {
        contractId: contract.id,
        userId: user1.id,
        content: '1-3 заалтыг шалгалаа. Одоогоор бүгд зүгээр.',
        type: 'TEXT',
      },
      {
        contractId: contract.id,
        userId: user2.id,
        content: 'Өөрчлөлтийг харлаа. Дунд шатны төлбөрийг нэмэх хэрэгтэй.',
        type: 'TEXT',
      },
      {
        contractId: contract.id,
        userId: user1.id,
        content: 'Зөвшөөрч байна. 30 хоног болгож шинэчилье.',
        type: 'TEXT',
      },
    ],
    skipDuplicates: true,
  });

  console.log('✅ Мессежүүд үүслээ');
  console.log('🎉 Seed амжилттай дууслаа!');
}

main()
  .catch((e) => {
    console.error('❌ Seed алдаа:', e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
