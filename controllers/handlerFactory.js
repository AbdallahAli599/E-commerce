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
