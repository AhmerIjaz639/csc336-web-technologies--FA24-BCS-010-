const fs = require("node:fs");
const path = require("node:path");
const mongoose = require("mongoose");
const { Product } = require("./models");

async function seedProducts() {
  await mongoose.connect(process.env.MONGODB_URI || "mongodb://127.0.0.1:27017/csc336_assignment4");
  const existingCount = await Product.countDocuments();

  if (existingCount === 0) {
    const products = JSON.parse(fs.readFileSync(path.join(__dirname, "seed-products.json"), "utf8"));
    await Product.insertMany(products.map((product) => ({
      productId: product.id,
      name: product.name,
      subtitle: product.subtitle,
      category: product.category,
      price: product.price,
      image: product.image,
      alt: product.alt
    })));
    console.log(`Seeded ${products.length} products.`);
  } else {
    console.log(`Database already contains ${existingCount} products; no products were added.`);
  }

  await mongoose.disconnect();
}

seedProducts().catch(async (error) => {
  console.error("Could not seed products:", error);
  await mongoose.disconnect().catch(() => {});
  process.exitCode = 1;
});
