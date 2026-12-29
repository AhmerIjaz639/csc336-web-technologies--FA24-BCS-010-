const mongoose = require("mongoose");
const slugify = require("slugify");

const productSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    slug: { type: String, required: true, unique: true, lowercase: true },
    subtitle: { type: String, trim: true, default: "" },
    description: { type: String, trim: true, default: "" },
    category: {
      type: String,
      required: true,
      trim: true,
      enum: ["Shoes", "Clothing", "Bags", "Hoodies"]
    },
    price: { type: Number, required: true, min: 0 },
    stock: { type: Number, required: true, default: 10, min: 0 },
    image: {
      type: String,
      default:
        "https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=900&q=80"
    },
    alt: { type: String, trim: true, default: "" },
    featured: { type: Boolean, default: false }
  },
  { timestamps: true }
);

productSchema.pre("validate", function () {
  if (this.isModified("name")) {
    this.slug = slugify(this.name, { lower: true, strict: true });
  }
});

module.exports = mongoose.model("Product", productSchema);
