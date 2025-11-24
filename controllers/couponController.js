const Coupon = require("../models/couponModel");
const Product = require("../models/productModel");
const mongoose = require("mongoose");

exports.createCoupon = async (req, res, next) => {
  try {
    const { name, expire, discount } = req.body;
    if (!name || !expire || discount === undefined) {
      return res.status(400).json({ message: "All fields are required" });
    }

    const coupon = await Coupon.create({ name, expire, discount });
    res.status(201).json({ data: coupon });
  } catch (err) {
    next(err);
  }
};

exports.listCoupons = async (req, res, next) => {
  try {
    const coupons = await Coupon.find().sort({ createdAt: -1 });
    res.json({ results: coupons.length, data: coupons });
  } catch (err) {
    next(err);
  }
};

exports.getCoupon = async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: "Invalid id" });
    }

    const coupon = await Coupon.findById(id);
    if (!coupon) {
      return res.status(404).json({ message: "Coupon not found" });
    }
    res.json({ data: coupon });
  } catch (err) {
    next(err);
  }
};

exports.updateCoupon = async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: "Invalid id" });
    }

    const allowed = ["name", "expire", "discount"];
    const updates = {};
    for (const k of allowed) {
      if (req.body[k] !== undefined) updates[k] = req.body[k];
    }

    const coupon = await Coupon.findByIdAndUpdate(id, updates, { new: true });
    if (!coupon) {
      return res.status(404).json({ message: "Coupon not found" });
    }
    res.json({ data: coupon });
  } catch (err) {
    next(err);
  }
};

exports.deleteCoupon = async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: "Invalid id" });
    }

    const coupon = await Coupon.findByIdAndDelete(id);
    if (!coupon) {
      return res.status(404).json({ message: "Coupon not found" });
    }
    res.json({ message: "Coupon deleted successfully" });
  } catch (err) {
    next(err);
  }
};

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
