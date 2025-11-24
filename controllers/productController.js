const Product = require("../models/productModel");
const factory = require("./handlerFactory");
const asyncHandler = require("express-async-handler");
const slugify = require("slugify");

// Use factory methods
exports.getProducts = factory.getAll(Product, "Products");
exports.deleteProduct = factory.deleteOne(Product);

// Custom getOne (populate category and brand)
exports.getProduct = factory.getOne(Product, {
  path: "reviews",
  select: "ratings title user",
});

// Custom create (handles multiple images)
exports.createProduct = asyncHandler(async (req, res) => {
  // Add slug
  if (req.body.title) {
    req.body.slug = slugify(req.body.title);
  }

  // Handle image uploads
  if (req.files) {
    if (req.files.imageCover) {
      req.body.imageCover = req.files.imageCover[0].filename;
    }
    if (req.files.images) {
      req.body.images = req.files.images.map((file) => file.filename);
    }
  }

  const product = await Product.create(req.body);
  res.status(201).json({ data: product });
});

// Custom update
exports.updateProduct = asyncHandler(async (req, res, next) => {
  if (req.body.title) {
    req.body.slug = slugify(req.body.title);
  }

  if (req.files) {
    if (req.files.imageCover) {
      req.body.imageCover = req.files.imageCover[0].filename;
    }
    if (req.files.images) {
      req.body.images = req.files.images.map((file) => file.filename);
    }
  }

  const product = await Product.findByIdAndUpdate(req.params.id, req.body, {
    new: true,
  });

  if (!product) {
    return next(
      new ApiError(`No product found for this id ${req.params.id}`, 404)
    );
  }

  res.status(200).json({ data: product });
});
