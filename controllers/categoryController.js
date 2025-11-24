const Category = require("../models/categoryModel");

exports.createCategory = async (req, res, next) => {
  try {
    const data = { name: req.body.name };
    if (req.file) data.image = req.file.filename; // if using multer
    const cat = await Category.create(data);
    res.status(201).json({ data: cat });
  } catch (err) {
    next(err);
  }
};

exports.getAll = async (req, res, next) => {
  try {
    const cats = await Category.find();
    res.json({ results: cats.length, data: cats });
  } catch (err) {
    next(err);
  }
};

exports.getOne = async (req, res, next) => {
  try {
    const cat = await Category.findById(req.params.id);
    if (!cat) return res.status(404).json({ message: "Not found" });
    res.json({ data: cat });
  } catch (err) {
    next(err);
  }
};

exports.update = async (req, res, next) => {
  try {
    const upd = await Category.findByIdAndUpdate(req.params.id, req.body, {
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
    await Category.findByIdAndDelete(req.params.id);
    res.status(204).send();
  } catch (err) {
    next(err);
  }
};
