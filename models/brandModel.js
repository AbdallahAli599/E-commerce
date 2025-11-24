const mongoose = require("mongoose");

const brandSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, unique: true },
    slug: { type: String, lowercase: true, index: true },
    image: String,
    description: String,
    active: { type: Boolean, default: true },
  },
  { timestamps: true }
);

brandSchema.pre("save", function (next) {
  if (!this.slug && this.name) {
    this.slug = this.name
      .toString()
      .trim()
      .toLowerCase()
      .replace(/\s+/g, "-")
      .replace(/[^a-z0-9\-]/g, "");
  }
  next();
});

module.exports = mongoose.model("Brand", brandSchema);
