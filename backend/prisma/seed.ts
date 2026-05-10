// prisma/seed.ts
import { PrismaClient } from '@prisma/client';
import * as bcrypt from 'bcrypt';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Starting seed...');

  // 1. Seed Report Categories
  console.log('📋 Seeding report categories...');
  
  const categories = [
    { name: 'SPAM', description: 'Unsolicited or repetitive content' },
    { name: 'HARASSMENT', description: 'Harassment, bullying, or hate speech' },
    { name: 'ILLEGAL_CONTENT', description: 'Content that violates laws or regulations' },
    { name: 'INAPPROPRIATE', description: 'Adult content or violence' },
    { name: 'MISINFORMATION', description: 'False or misleading information' },
    { name: 'INTELLECTUAL_PROPERTY', description: 'Copyright or trademark violation' },
    { name: 'BUG_REPORT', description: 'Technical issue or bug' },
    { name: 'OTHER', description: 'Other issues not covered above' },
  ];

  for (const category of categories) {
    await prisma.reportCategory.upsert({
      where: { name: category.name },
      update: {},
      create: category,
    });
  }
  console.log(`✅ ${categories.length} report categories seeded`);

  // 2. Seed Users (Admin, Editor, User)
  console.log('👤 Seeding users...');
  
  const hashedPassword = await bcrypt.hash('password123', 10);

  const users = [
    {
      email: 'admin@example.com',
      name: 'Admin User',
      password: hashedPassword,
      role: 'ADMIN',
      isActive: true,
    },
    {
      email: 'editor@example.com',
      name: 'Editor User',
      password: hashedPassword,
      role: 'EDITOR',
      isActive: true,
    },
    {
      email: 'user@example.com',
      name: 'Regular User',
      password: hashedPassword,
      role: 'USER',
      isActive: true,
    },
  ];

  for (const user of users) {
    await prisma.user.upsert({
      where: { email: user.email },
      update: {},
      create: user,
    });
  }
  console.log(`✅ ${users.length} users seeded`);

  // 3. Seed Categories
  console.log('📁 Seeding categories...');
  
  const categoriesList = [
    { name: 'Teknologi', slug: 'teknologi', description: 'Berita seputar teknologi' },
    { name: 'Olahraga', slug: 'olahraga', description: 'Berita olahraga' },
    { name: 'Kesehatan', slug: 'kesehatan', description: 'Tips dan berita kesehatan' },
    { name: 'Pendidikan', slug: 'pendidikan', description: 'Berita pendidikan' },
    { name: 'Bisnis', slug: 'bisnis', description: 'Berita ekonomi dan bisnis' },
  ];

  for (const category of categoriesList) {
    await prisma.category.upsert({
      where: { slug: category.slug },
      update: {},
      create: category,
    });
  }
  console.log(`✅ ${categoriesList.length} categories seeded`);

  // 4. Seed Tags
  console.log('🏷️ Seeding tags...');
  
  const tagsList = [
    { name: 'JavaScript', slug: 'javascript' },
    { name: 'TypeScript', slug: 'typescript' },
    { name: 'React', slug: 'react' },
    { name: 'Node.js', slug: 'node-js' },
    { name: 'NestJS', slug: 'nestjs' },
  ];

  for (const tag of tagsList) {
    await prisma.tag.upsert({
      where: { slug: tag.slug },
      update: {},
      create: tag,
    });
  }
  console.log(`✅ ${tagsList.length} tags seeded`);

  console.log('🎉 Seed completed successfully!');
}

main()
  .catch((e) => {
    console.error('❌ Seed failed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });