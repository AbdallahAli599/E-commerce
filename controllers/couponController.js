const Coupon = require("../models/couponModel");
const factory = require("./handlerFactory");
const Product = require("../models/productModel");

exports.createCoupon = factory.createOne(Coupon);
exports.listCoupons = factory.getAll(Coupon);
exports.getCoupon = factory.getOne(Coupon);
exports.updateCoupon = factory.updateOne(Coupon);
exports.deleteCoupon = factory.deleteOne(Coupon);

// Apply coupon to calculate discount on products
exports.applyCoupon = async (req, res, next) => {
  try {
    const { code, products } = req.body;
    if (!code || !Array.isArray(products) || products.length === 0) {
      return res
        .status(400)
        .json({ message: "Code and products are required" });
    }

    const coupon = await Coupon.findOne({ name: code.toUpperCase() });
    if (!coupon) {
      return res.status(404).json({ message: "Coupon not found" });
    }
    if (new Date() > coupon.expire) {
      return res.status(400).json({ message: "Coupon has expired" });
    }

    let total = 0;
    for (const prod of products) {
      const product = await Product.findById(prod.productId);
      if (product) {
        total += product.price * prod.quantity;
      }
    }

    const discountAmount = (total * coupon.discount) / 100;
    const newTotal = total - discountAmount;

    res.json({
      originalTotal: total,
      discount: discountAmount,
      newTotal: newTotal,
    });
  } catch (err) {
    next(err);
  }
};
