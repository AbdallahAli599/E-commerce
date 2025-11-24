const Subcategory = require("../models/subcategoryModel");
const factory = require("./handlerFactory");

// Middleware for nested routes
exports.setCategoryIdToBody = (req, res, next) => {
  if (!req.body.parent) {
    req.body.parent = req.params.catId;
  }
  next();
};

exports.setCategoryFilter = (req, res, next) => {
  let filterObject = {};
  if (req.params.categoryId) filterObject = { category: req.params.categoryId };
  req.filterObj = filterObject;
  next();
};

// Use factory functions for CRUD operations
exports.getSubcategories = factory.getAll(Subcategory);
exports.getSubcategory = factory.getOne(Subcategory);
exports.createSubcategory = factory.createOne(Subcategory);
exports.updateSubcategory = factory.updateOne(Subcategory);
exports.deleteSubcategory = factory.deleteOne(Subcategory);
