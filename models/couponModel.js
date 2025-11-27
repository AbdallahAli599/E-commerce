const mongoose = require("mongoose");

const couponSchema = new mongoose.Schema(
  {
    // From POST /coupons request
    name: {
      type: String,
      required: [true, "Coupon name is required"],
      unique: true,
      uppercase: true,
      trim: true,
    },
    expire: {
      type: Date,
      required: [true, "Expire date is required"],
    },
    discount: {
      type: Number,
      required: [true, "Discount is required"],
      min: 0,
      max: 100, // Percentage
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model("Coupon", couponSchema);
