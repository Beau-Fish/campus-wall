import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';
const prisma = new PrismaClient();

const schoolId = Number(process.argv[2]) || 1;
const username = process.argv[3] || 'admin_demo';
const password = process.argv[4] || 'admin123';

const hashedPassword = await bcrypt.hash(password, 10);

const admin = await prisma.user.upsert({
  where: {
    openid_schoolId: { openid: 'dev_admin', schoolId },
  },
  update: { role: 'admin', username, password: hashedPassword },
  create: {
    schoolId,
    openid: 'dev_admin',
    nickname: '管理员',
    role: 'admin',
    username,
    password: hashedPassword,
  },
});
console.log('Admin user ready:', admin.id, admin.nickname, admin.role, admin.username);
await prisma.$disconnect();
