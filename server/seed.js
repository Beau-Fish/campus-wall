import prisma from './utils/prisma.js';
import bcrypt from 'bcryptjs';

async function seed() {
  console.log('开始初始化校园数据...\n');

  const hashedPassword = await bcrypt.hash('admin123', 10);

  const schools = [
    { name: '示例大学', code: 'demo', themeColor: '#1989fa' },
    { name: '第一中学', code: 'yizhong', themeColor: '#07c160' },
    { name: '华中科技大学', code: 'hust', themeColor: '#ff976a' },
  ];

  for (const s of schools) {
    const school = await prisma.school.upsert({
      where: { code: s.code },
      update: { name: s.name },
      create: { name: s.name, code: s.code, status: 1, config: { themeColor: s.themeColor } },
    });
    console.log(`学校: ${school.name} (code: ${school.code})`);

    // 给每个学校创建一个管理员
    await prisma.user.upsert({
      where: {
        openid_schoolId: {
          openid: 'admin_' + s.code,
          schoolId: school.id,
        },
      },
      update: { role: 'admin', username: 'admin_' + s.code, password: hashedPassword },
      create: {
        schoolId: school.id,
        openid: 'admin_' + s.code,
        nickname: s.name + '管理员',
        role: 'admin',
        username: 'admin_' + s.code,
        password: hashedPassword,
      },
    });
  }

  console.log('\n初始化完成！');
  console.log('管理员账号: admin_demo / admin123');
}

seed()
  .catch((e) => {
    console.error('初始化失败:', e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
