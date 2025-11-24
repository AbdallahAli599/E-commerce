const Category = require("../models/categoryModel");
const factory = require("./handlerFactory");
const asyncHandler = require("express-async-handler");
const slugify = require("slugify");
const ApiError = require("../utils/apiError");

// Use factory methods directly
exports.getCategories = factory.getAll(Category);
exports.getCategory = factory.getOne(Category);
exports.deleteCategory = factory.deleteOne(Category);

// Custom create (adds slug and handles image)
exports.createCategory = asyncHandler(async (req, res, next) => {
  const { name } = req.body;
  const data = { name };

  // Add slug
  if (name) data.slug = slugify(name);

  // Add image if uploaded
  if (req.file) data.image = req.file.filename;

  const category = await Category.create(data);
  res.status(201).json({ data: category });
});

// Custom update (handles image)
exports.updateCategory = asyncHandler(async (req, res, next) => {
  const { name } = req.body;
  const updateData = {};

  if (name) {
    updateData.name = name;
    updateData.slug = slugify(name);
  }

  if (req.file) updateData.image = req.file.filename;

  const category = await Category.findByIdAndUpdate(req.params.id, updateData, {
    new: true,
  });

  if (!category) {
    return next(
      new ApiError(`No category found for this id ${req.params.id}`, 404)
    );
  }

  res.status(200).json({ data: category });
});
