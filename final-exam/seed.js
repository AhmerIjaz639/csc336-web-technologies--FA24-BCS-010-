const fs = require("fs");
const path = require("path");
const bcrypt = require("bcryptjs");
const config = require("config");
const mongoose = require("mongoose");
const Category = require("./models/Category");
const Product = require("./models/Product");
const User = require("./models/User");

const categoryNames = {
  shoes: "Shoes",
  bags: "Bags",
  clothes: "Clothing",
  hoodies: "Hoodies"
};

async function seed() {
  await mongoose.connect(config.get("mongoURI"));
  const sourceProducts = JSON.parse(
    fs.readFileSync(path.join(__dirname, "public/products.json"), "utf8")
  );
  const categoryBySlug = new Map();

  for (const name of Object.values(categoryNames)) {
    let category = await Category.findOne({ name });
    if (!category) {
      category = await Category.create({
        name,
        description: `${name} for movement and everyday life.`
      });
    }
    categoryBySlug.set(name.toLowerCase(), category);
  }

  for (const item of sourceProducts) {
    const category = categoryBySlug.get(categoryNames[item.category].toLowerCase());
    const existingProduct = await Product.findOne({ name: item.name });
    if (!existingProduct) {
      await Product.create({
        name: item.name,
        subtitle: item.subtitle,
        description: `${item.name} pairs a clean Nike-inspired look with comfort for everyday movement.`,
        category: category._id,
        price: item.price,
        image: item.image,
        alt: item.alt,
        featured: ["air-max-90", "air-force-1", "court-vision-low", "elemental-backpack"].includes(item.id)
      });
    }
  }

  const adminEmail = (process.env.NIKE_ADMIN_EMAIL || "admin@nikestore.test").toLowerCase();
  let admin = await User.findOne({ email: adminEmail });
  if (!admin) {
    admin = await User.create({
      name: "Store Admin",
      email: adminEmail,
      password: await bcrypt.hash(process.env.NIKE_ADMIN_PASSWORD || "NikeAdmin123!", 12),
      role: "admin"
    });
  } else if (admin.role !== "admin") {
    throw new Error(
      `${adminEmail} already belongs to a non-admin account. Set NIKE_ADMIN_EMAIL to a different address.`
    );
  }

  console.log(`Seed complete: ${sourceProducts.length} sample products and ${adminEmail}.`);
  if (!process.env.NIKE_ADMIN_PASSWORD) {
    console.log("Demo admin password: NikeAdmin123! (change it before any public deployment).");
  }
  await mongoose.disconnect();
}

seed().catch(async (error) => {
  console.error("Seed failed:", error);
  await mongoose.disconnect().catch(() => {});
  process.exitCode = 1;
});
