"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
Object.defineProperty(exports, "__esModule", { value: true });
const client_1 = require("@prisma/client");
const bcrypt = __importStar(require("bcrypt"));
const prisma = new client_1.PrismaClient();
async function main() {
    console.log('🌱 Starting seed...');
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
//# sourceMappingURL=seed.js.map