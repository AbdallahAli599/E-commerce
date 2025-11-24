const Review = require("../models/reviewModel");
const Product = require("../models/productModel");
const mongoose = require("mongoose");

/**
 * Create review for a product
 * - productId can come from req.params.productId (nested route) or req.body.product
 * - user comes from req.user (protect middleware)
 */
exports.createReview = async (req, res, next) => {
  try {
    const productId = req.params.productId || req.body.product;
    if (!productId)
      return res.status(400).json({ message: "product id is required" });
    if (!mongoose.Types.ObjectId.isValid(productId))
      return res.status(400).json({ message: "Invalid product id" });

    const product = await Product.findById(productId);
    if (!product) return res.status(404).json({ message: "Product not found" });

    // Prevent duplicate review by same user (optional). DB unique index will enforce too.
    const existing = await Review.findOne({
      product: productId,
      user: req.user._id,
    });
    if (existing)
      return res
        .status(400)
        .json({ message: "You already reviewed this product" });

    const data = {
      product: productId,
      user: req.user._id,
      rating: req.body.rating,
      title: req.body.title,
      body: req.body.body,
    };

    const review = await Review.create(data);
    res.status(201).json({ data: review });
  } catch (err) {
    // handle duplicate index error
    if (err.code === 11000)
      return res
        .status(400)
        .json({ message: "You already reviewed this product" });
    next(err);
  }
};

/**
 * Get all reviews for a product OR all reviews (admin)
 * - If nested under /products/:productId/reviews -> list product reviews
 * - Else /api/v1/reviews -> list all reviews (admin may use filters)
 */
exports.listReviews = async (req, res, next) => {
  try {
    const filter = {};
    if (req.params.productId) filter.product = req.params.productId;
    if (req.query.user) filter.user = req.query.user;
    if (req.query.q) filter.body = new RegExp(req.query.q, "i");

    const page = Math.max(1, parseInt(req.query.page || "1", 10));
    const limit = Math.max(1, parseInt(req.query.limit || "20", 10));
    const skip = (page - 1) * limit;

    const [total, reviews] = await Promise.all([
      Review.countDocuments(filter),
      Review.find(filter).skip(skip).limit(limit).sort({ createdAt: -1 }),
    ]);

    res.json({
      results: reviews.length,
      total,
      page,
      pages: Math.ceil(total / limit),
      data: reviews,
    });
  } catch (err) {
    next(err);
  }
};

/**
 * Get single review (by id)
 */
exports.getReview = async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id))
      return res.status(400).json({ message: "Invalid id" });

    const review = await Review.findById(id);
    if (!review) return res.status(404).json({ message: "Review not found" });

    res.json({ data: review });
  } catch (err) {
    next(err);
  }
};

/**
 * Update review (only owner or admin)
 */
exports.updateReview = async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id))
      return res.status(400).json({ message: "Invalid id" });

    const review = await Review.findById(id);
    if (!review) return res.status(404).json({ message: "Review not found" });

    // owner or admin
    if (
      review.user.toString() !== req.user._id.toString() &&
      req.user.role !== "admin"
    ) {
      return res.status(403).json({ message: "Forbidden" });
    }

    const allowed = ["rating", "title", "body", "active"];
    for (const i of allowed) {
      if (req.body[i] !== undefined) review[i] = req.body[i];
    }

    await review.save();
    res.json({ data: review });
  } catch (err) {
    next(err);
  }
};

/**
 * Delete review (owner or admin)
 */
exports.deleteReview = async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id))
      return res.status(400).json({ message: "Invalid id" });

    const review = await Review.findById(id);
    if (!review) return res.status(404).json({ message: "Review not found" });

    // only owner or admin can delete
    if (
      review.user.toString() !== req.user._id.toString() &&
      req.user.role !== "admin"
    ) {
      return res.status(403).json({ message: "Forbidden" });
    }

    await Review.findByIdAndDelete(id); // post hook will recalc ratings
    res.status(204).send();
  } catch (err) {
    next(err);
  }
};
