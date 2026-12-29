require("dotenv").config();

const fs = require("fs");
const path = require("path");
const bcrypt = require("bcryptjs");
const mongoose = require("mongoose");
const Product = require("./models/Product");
const User = require("./models/User");

async function seed() {
  const mongoUri = process.env.MONGO_URI;
  if (!mongoUri) throw new Error("MONGO_URI is required. Add it to a .env file.");

  await mongoose.connect(mongoUri);
  const sourceProducts = JSON.parse(
    fs.readFileSync(path.join(__dirname, "public/products.json"), "utf8")
  );
  const categoryNames = {
    shoes: "Shoes",
    bags: "Bags",
    clothes: "Clothing",
    hoodies: "Hoodies"
  };
  const personalizedProducts = sourceProducts.slice(0, 8).map((item, index) => ({
    name: item.name,
    subtitle: item.subtitle,
    description: `${item.name} pairs a clean Nike-inspired look with comfort for everyday movement.`,
    category: categoryNames[item.category],
    price: item.price,
    image: item.image,
    alt: item.alt,
    stock: index % 3 === 0 ? 12 : 6,
    featured: index < 4
  }));

  await Product.deleteMany({});
  await Product.insertMany(personalizedProducts);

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

  console.log(`Seed complete: exactly 8 products and ${adminEmail}.`);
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
