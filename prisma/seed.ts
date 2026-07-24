import prisma from '../src/lib/prisma';
import bcrypt from 'bcryptjs';

const seedProducts = [
  {
    id: 'prod_1',
    name_en: 'Manipruek Red Honey',
    name_th: 'มณีพฤกษ์ เรด ฮันนี่',
    description_en: 'A premium single-origin coffee with a complex flavor profile, featuring honey sweetness and lively acidity.',
    description_th: 'กาแฟซิงเกิลออริจินเกรดพรีเมียมจากดอยมณีพฤกษ์ ให้ความหวานฉ่ำแบบผลไม้และความเปรี้ยวที่สดชื่นลงตัว',
    imageUrl: 'https://res.cloudinary.com/jeh0l3hp/image/upload/v1784872240/let-it-beans-products/vjwnnop0bezxpytljm2s.png',
    origin_en: 'Nan, Thailand (1500 masl)',
    origin_th: 'น่าน, ประเทศไทย (1500 masl)',
    tasteNote_en: 'Fruity, Floral, Sour',
    tasteNote_th: 'ผลไม้, ดอกไม้, เปรี้ยวสดชื่น',
    washingProcess_en: 'Honey Process',
    washingProcess_th: 'ฮันนี่ โปรเซส',
    roast_en: 'Light (1/5)',
    roast_th: 'คั่วอ่อน (1/5)',
    variants: [
      { size: '250g', price: 200, inventory: 100 },
      { size: '500g', price: 350, inventory: 50 },
      { size: '1000g', price: 650, inventory: 20 },
    ]
  },
  {
    id: 'prod_2',
    name_en: 'Pataboki',
    name_th: 'พะตะบอคี',
    description_en: 'An exceptional washed arabica coffee from Mae Hong Son, delivering a clean cup with complex nutty and cocoa tones.',
    description_th: 'กาแฟอาราบิก้าจากพะตะบอคี จังหวัดแม่ฮ่องสอน รสชาติสะอาดสะอ้านตามสไตล์ Washed Process มีกลิ่นอายถั่วคั่วและโกโก้',
    imageUrl: 'https://res.cloudinary.com/jeh0l3hp/image/upload/v1784872243/let-it-beans-products/vdoa9o7xjw79ytb8w2c4.png',
    origin_en: 'Mae Hong Son, Thailand (1200 masl)',
    origin_th: 'แม่ฮ่องสอน, ประเทศไทย (1200 masl)',
    tasteNote_en: 'Sour, Nutty, Cocoa, Roasted',
    tasteNote_th: 'เปรี้ยวอมหวาน, ถั่วคั่ว, โกโก้, โทนคั่วหอม',
    washingProcess_en: 'Washed Process',
    washingProcess_th: 'วอช โปรเซส',
    roast_en: 'Medium (3/5)',
    roast_th: 'คั่วกลาง (3/5)',
    variants: [
      { size: '250g', price: 200, inventory: 100 },
      { size: '500g', price: 350, inventory: 50 },
      { size: '1000g', price: 650, inventory: 20 },
    ]
  },
  {
    id: 'prod_3',
    name_en: 'Phukhaa',
    name_th: 'ภูคา',
    description_en: 'A full-bodied natural process coffee from Nan Province, offering natural sweetness with distinct chocolate and sweet berry notes.',
    description_th: 'กาแฟโปรเซสแบบธรรมชาติจากเทือกเขาภูคา จังหวัดน่าน บอดี้แน่น รสสัมผัสหวานฉ่ำแบบผลไม้ตระกูลเบอร์รี่และรสโกโก้เข้มข้น',
    imageUrl: 'https://res.cloudinary.com/jeh0l3hp/image/upload/v1784872244/let-it-beans-products/i2i8uvrvc3sayrr2igng.png',
    origin_en: 'Nan, Thailand (1100 masl)',
    origin_th: 'น่าน, ประเทศไทย (1100 masl)',
    tasteNote_en: 'Cocoa, Sweet, Fruity',
    tasteNote_th: 'โกโก้, หวานธรรมชาติ, ผลไม้',
    washingProcess_en: 'Natural Process',
    washingProcess_th: 'เนเชอรัล โปรเซส',
    roast_en: 'Medium (3/5)',
    roast_th: 'คั่วกลาง (3/5)',
    variants: [
      { size: '250g', price: 200, inventory: 100 },
      { size: '500g', price: 350, inventory: 50 },
      { size: '1000g', price: 650, inventory: 20 },
    ]
  },
  {
    id: 'prod_4',
    name_en: 'Dulapur',
    name_th: 'ดูลาเปอร์',
    description_en: 'A dark, rich single-origin washed coffee from Mae Hong Son. Characterized by low acidity, full body, and rich herbal/sherry notes.',
    description_th: 'กาแฟดูลาเปอร์จากแม่ฮ่องสอน คั่วระดับเข้ม มีบอดี้ที่หนาแน่น รสสัมผัสโทนสมุนไพรและเหล้าเชอร์รี่ ความเปรี้ยวต่ำ',
    imageUrl: 'https://res.cloudinary.com/jeh0l3hp/image/upload/v1784872246/let-it-beans-products/skd2qdasfa9edkvh2rno.png',
    origin_en: 'Mae Hong Son, Thailand (1200 masl)',
    origin_th: 'แม่ฮ่องสอน, ประเทศไทย (1200 masl)',
    tasteNote_en: 'Cocoa, Nutty, Sherry, Herbal',
    tasteNote_th: 'โกโก้, ถั่ว, เชอร์รี่, สมุนไพรอ่อนๆ',
    washingProcess_en: 'Washed Process',
    washingProcess_th: 'วอช โปรเซส',
    roast_en: 'Dark (5/5)',
    roast_th: 'คั่วเข้ม (5/5)',
    variants: [
      { size: '250g', price: 200, inventory: 100 },
      { size: '500g', price: 350, inventory: 50 },
      { size: '1000g', price: 650, inventory: 20 },
    ]
  }
];

async function main() {
  console.log(`Start seeding products ...`);

  // Clear existing transactions and products to ensure clean slate
  await prisma.order.deleteMany({});
  await prisma.cartItem.deleteMany({});
  await prisma.product.deleteMany({});

  for (const p of seedProducts) {
    const product = await prisma.product.create({
      data: {
        id: p.id,
        name_en: p.name_en,
        name_th: p.name_th,
        description_en: p.description_en,
        description_th: p.description_th,
        imageUrl: p.imageUrl,
        origin_en: p.origin_en,
        origin_th: p.origin_th,
        tasteNote_en: p.tasteNote_en,
        tasteNote_th: p.tasteNote_th,
        washingProcess_en: p.washingProcess_en,
        washingProcess_th: p.washingProcess_th,
        roast_en: p.roast_en,
        roast_th: p.roast_th,
        variants: {
          create: p.variants,
        }
      },
    });
    console.log(`Created product with id: ${product.id}`);
  }

  // Seed Initial Admin User dynamically from Environment Variables
  const password = '123456789';
  const hashedPassword = bcrypt.hashSync(password, 10);

  // Seed Demo Admin User (Read-Only) for Portfolio Showcase
  const demoAdminEmail = 'demo-admin@letitbeans.com';
  console.log(`Seeding demo admin account (${demoAdminEmail})...`);
  await prisma.user.upsert({
    where: { email: demoAdminEmail },
    update: { password: hashedPassword, role: 'admin_readonly' },
    create: { email: demoAdminEmail, name: 'Demo Admin (Read-Only)', password: hashedPassword, role: 'admin_readonly', avatarUrl: "https://images.unsplash.com/photo-1514888286974-6c03e2ca1dba?q=80&w=50&h=50&auto=format&fit=crop" },
  });

  // Seed Demo Customer User for Portfolio Showcase
  const demoCustomerEmail = 'demo-customer@letitbeans.com';
  console.log(`Seeding demo customer account (${demoCustomerEmail})...`);
  await prisma.user.upsert({
    where: { email: demoCustomerEmail },
    update: { password: hashedPassword, role: 'user' },
    create: {
      email: demoCustomerEmail,
      name: 'Demo Customer',
      password: hashedPassword,
      role: 'user',
      avatarUrl: "https://images.unsplash.com/photo-1533738363-b7f9aef128ce?q=80&w=50&h=50&auto=format&fit=crop",
      recipientName: 'Karin N.',
      phone: '0812345678',
      street: '123 Coffee Roasters Way',
      city: 'Bangkok',
      state: 'Bangkok',
      country: 'Thailand',
      zip: '10110',
    },
  });

  console.log(`Seeding finished successfully.`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
