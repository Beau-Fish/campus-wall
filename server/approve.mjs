import { PrismaClient } from '@prisma/client';
const prisma = new PrismaClient();
const r = await prisma.post.updateMany({
  where: { status: 'pending' },
  data: { status: 'approved' },
});
console.log(`Approved ${r.count} posts`);
await prisma.$disconnect();
