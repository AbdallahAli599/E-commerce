const Product = require("../models/productModel");

exports.createProduct = async (req, res, next) => {
  try {
    const body = req.body;
    // If using multer, files are in req.files
    if (req.files) {
      if (req.files.imageCover)
        body.imageCover = req.files.imageCover[0].filename;
      if (req.files.images)
        body.images = req.files.images.map((f) => f.filename);
    }
    const product = await Product.create(body);
    res.status(201).json({ data: product });
  } catch (err) {
    next(err);
  }
};

exports.getAll = async (req, res, next) => {
  try {
    // support fields query like ?fields=title,category
    let query = Product.find();
    if (req.query.fields)
      query = query.select(req.query.fields.split(",").join(" "));
    const prods = await query.populate("category");
    res.json({ results: prods.length, data: prods });
  } catch (err) {
    next(err);
  }
};
exports.getOne = async (req, res, next) => {
  try {
    const prod = await Product.findById(req.params.id).populate("category");
    if (!prod) return res.status(404).json({ message: "Not found" });
    res.json({ data: prod });
  } catch (err) {
    next(err);
  }
};

exports.update = async (req, res, next) => {
  try {
    const body = req.body;
    // If using multer, files are in req.files
    if (req.files) {
      if (req.files.imageCover)
        body.imageCover = req.files.imageCover[0].filename;
      if (req.files.images)
        body.images = req.files.images.map((f) => f.filename);
    }
    const upd = await Product.findByIdAndUpdate(req.params.id, body, {
      new: true,
      runValidators: true,
    });
    res.json({ data: upd });
  } catch (err) {
    next(err);
  }
};

exports.delete = async (req, res, next) => {
  try {
    await Product.findByIdAndDelete(req.params.id);
    res.status(204).send();
  } catch (err) {
    next(err);
  }
};
