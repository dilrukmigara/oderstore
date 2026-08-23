import "dotenv/config";
import { prisma } from "../lib/prisma";
import bcrypt from "bcryptjs";

async function main() {
  console.log("🌱 Seeding Chamlee Grocery database...");

  // Create admin user
  const adminPassword = await bcrypt.hash("admin123", 12);
  const admin = await prisma.user.upsert({
    where: { phone: "0700000000" },
    update: {},
    create: {
      name: "Chamlee Admin",
      phone: "0700000000",
      password: adminPassword,
      role: "ADMIN",
      isVerified: true,
    },
  });
  console.log(`✅ Admin user: phone=0700000000, password=admin123`);

  // Create categories
  const categories = [
    { name: "Rice & Grains", slug: "rice-grains", sortOrder: 1 },
    { name: "Dairy & Eggs", slug: "dairy-eggs", sortOrder: 2 },
    { name: "Cooking Oils", slug: "cooking-oils", sortOrder: 3 },
    { name: "Sugar & Salt", slug: "sugar-salt", sortOrder: 4 },
    { name: "Beverages", slug: "beverages", sortOrder: 5 },
    { name: "Cleaning & Household", slug: "cleaning-household", sortOrder: 6 },
    { name: "Personal Care", slug: "personal-care", sortOrder: 7 },
    { name: "Snacks & Biscuits", slug: "snacks-biscuits", sortOrder: 8 },
    { name: "Flour & Baking", slug: "flour-baking", sortOrder: 9 },
    { name: "Canned & Dry Goods", slug: "canned-dry-goods", sortOrder: 10 },
  ];

  const createdCategories: Record<string, string> = {};
  for (const cat of categories) {
    const created = await prisma.category.upsert({
      where: { slug: cat.slug },
      update: {},
      create: { ...cat, isActive: true },
    });
    createdCategories[cat.slug] = created.id;
    console.log(`  📦 Category: ${cat.name}`);
  }

  // Create sample products
  const products = [
    {
      name: "Samba Rice 5kg",
      description: "Premium quality Samba rice, 5kg bag",
      price: 2400,
      stock: 50,
      slug: "rice-grains",
    },
    {
      name: "Basmati Rice 1kg",
      description: "Aromatic Basmati rice, 1kg pack",
      price: 650,
      stock: 30,
      slug: "rice-grains",
    },
    {
      name: "Sugar 1kg",
      description: "White refined sugar, 1kg",
      price: 350,
      stock: 100,
      slug: "sugar-salt",
    },
    {
      name: "Sugar 2kg",
      description: "White refined sugar, 2kg bag",
      price: 700,
      stock: 60,
      slug: "sugar-salt",
    },
    {
      name: "Milk Powder 400g",
      description: "Full cream milk powder, 400g tin",
      price: 1200,
      stock: 25,
      slug: "dairy-eggs",
    },
    {
      name: "Coconut Oil 1L",
      description: "Pure coconut oil, 1 litre bottle",
      price: 850,
      stock: 40,
      slug: "cooking-oils",
    },
    {
      name: "Vegetable Oil 1L",
      description: "Refined vegetable oil, 1 litre",
      price: 520,
      stock: 35,
      slug: "cooking-oils",
    },
    {
      name: "Flour 1kg",
      description: "All purpose wheat flour, 1kg",
      price: 280,
      stock: 80,
      slug: "flour-baking",
    },
    {
      name: "Salt 500g",
      description: "Iodized table salt, 500g",
      price: 120,
      stock: 200,
      slug: "sugar-salt",
    },
    {
      name: "Washing Powder 1kg",
      description: "Laundry washing powder, 1kg pack",
      price: 480,
      stock: 45,
      slug: "cleaning-household",
    },
    {
      name: "Soap Bar (Pack of 4)",
      description: "Bathing soap bar, pack of 4",
      price: 360,
      stock: 60,
      slug: "personal-care",
    },
    {
      name: "Biscuits Marie 200g",
      description: "Marie biscuits, 200g pack",
      price: 180,
      stock: 5,
      slug: "snacks-biscuits",
    },
    {
      name: "Canned Fish 425g",
      description: "Mackerel in brine, 425g can",
      price: 380,
      stock: 0,
      slug: "canned-dry-goods",
    },
    {
      name: "Tea 100g",
      description: "Ceylon black tea, 100g pack",
      price: 320,
      stock: 70,
      slug: "beverages",
    },
    {
      name: "Instant Noodles (Pack of 5)",
      description: "Chicken flavour instant noodles, 5 pack",
      price: 250,
      stock: 90,
      slug: "snacks-biscuits",
    },
  ];

  for (const product of products) {
    const { slug, ...productData } = product;
    const categoryId = createdCategories[slug];

    const stockStatus =
      product.stock === 0
        ? "OUT_OF_STOCK"
        : product.stock <= 5
        ? "LOW_STOCK"
        : "IN_STOCK";

    await prisma.product.upsert({
      where: { id: `seed-${product.name.toLowerCase().replace(/\s+/g, "-")}` },
      update: {},
      create: {
        id: `seed-${product.name.toLowerCase().replace(/\s+/g, "-")}`,
        ...productData,
        categoryId,
        stockStatus,
        isActive: true,
      },
    });
    console.log(`  🛒 Product: ${product.name} (${stockStatus})`);
  }

  console.log("\n✨ Seeding complete!");
  console.log("\n🔑 Admin Login:");
  console.log("   URL: /admin/login");
  console.log("   Phone: 0700000000");
  console.log("   Password: admin123");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
