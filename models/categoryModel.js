const mongoose = require("mongoose");

const categorySchema = new mongoose.Schema(
  {
    name: { type: String, required: true, unique: true },
    image: String,
    description: String,
    active: { type: Boolean, default: true },
  },
  { timestamps: true }
);

// Virtual populate for subcategories
categorySchema.virtual("subcategories", {
  ref: "Subcategory",
  localField: "_id",
  foreignField: "parent",
  justOne: false,
});

// Ensure virtuals are included when converting to JSON
categorySchema.set("toObject", { virtuals: true });
categorySchema.set("toJSON", { virtuals: true });

module.exports = mongoose.model("Category", categorySchema);
