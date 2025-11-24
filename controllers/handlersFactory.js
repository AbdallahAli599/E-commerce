const asyncHandler = require("express-async-handler");
const ApiFeatures = require("../utils/apiFeatures");
const ApiError = require("../utils/apiError");

// DELETE ONE - Works for any model
exports.deleteOne = (Model) =>
  asyncHandler(async (req, res, next) => {
    const { id } = req.params;
    const document = await Model.findByIdAndDelete(id);

    if (!document) {
      return next(new ApiError(`No document found for this id ${id}`, 404));
    }

    res.status(204).send();
  });

// UPDATE ONE - Works for any model
exports.updateOne = (Model) =>
  asyncHandler(async (req, res, next) => {
    const document = await Model.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true } // Return updated document
    );

    if (!document) {
      return next(
        new ApiError(`No document found for this id ${req.params.id}`, 404)
      );
    }

    res.status(200).json({ data: document });
  });

// CREATE ONE - Works for any model
exports.createOne = (Model) =>
  asyncHandler(async (req, res, next) => {
    const document = await Model.create(req.body);
    res.status(201).json({ data: document });
  });

// GET ONE - Works for any model
exports.getOne = (Model, populateOpt) =>
  asyncHandler(async (req, res, next) => {
    const { id } = req.params;

    // Build query
    let query = Model.findById(id);

    // Populate if needed (for relationships)
    if (populateOpt) {
      query = query.populate(populateOpt);
    }

    const document = await query;

    if (!document) {
      return next(new ApiError(`No document found for this id ${id}`, 404));
    }

    res.status(200).json({ data: document });
  });

// GET ALL - Works for any model with pagination and filtering
exports.getAll = (Model, modelName = "") =>
  asyncHandler(async (req, res) => {
    // For nested routes (e.g., /products/:productId/reviews)
    let filter = {};
    if (req.filterObj) {
      filter = req.filterObj;
    }

    // Build query
    const documentsCounts = await Model.countDocuments();
    const apiFeatures = new ApiFeatures(Model.find(filter), req.query)
      .paginate(documentsCounts)
      .filter()
      .search(modelName)
      .limitFields()
      .sort();

    // Execute query
    const { mongooseQuery, paginationResult } = apiFeatures;
    const documents = await mongooseQuery;

    res.status(200).json({
      results: documents.length,
      paginationResult,
      data: documents,
    });
  });

// ==========================================
// EXAMPLE: CATEGORY CONTROLLER (categoryController.js)
// ==========================================
// Using the factory + custom logic

const Category = require("../models/categoryModel");
const factory = require("./handlerFactory");
const asyncHandler = require("express-async-handler");
const slugify = require("slugify");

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

// ==========================================
// UTILS: asyncHandler.js
// ==========================================
// Wraps async functions to catch errors

module.exports = (fn) => {
  return (req, res, next) => {
    fn(req, res, next).catch(next);
  };
};

// ==========================================
// DECISION TREE: When to Use Factory vs Custom
// ==========================================

/*
USE FACTORY (100%) FOR:
✓ Brands - Simple CRUD
✓ Coupons - Simple CRUD
✓ Reviews - Basic operations

USE FACTORY (80%) + CUSTOM (20%) FOR:
✓ Categories - Factory + custom create/update for images
✓ Subcategories - Factory + middleware for nested routes
✓ Products - Factory + custom create/update for multiple images

CUSTOM CONTROLLERS (Special Logic):
✓ Authentication - Login, signup, password reset
✓ Users - Password hashing, role management
✓ Cart - Calculate totals, apply coupons
✓ Orders - Create from cart, payment integration
✓ Wishlist - Array manipulation

RULE OF THUMB:
- If it's just database CRUD → Use Factory 100%
- If it has file uploads → Factory + custom create/update
- If it has complex business logic → Custom controller
- If it has nested routes → Factory + middleware
*/
