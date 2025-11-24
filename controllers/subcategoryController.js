const Subcategory = require("../models/subcategoryModel");
const Category = require("../models/categoryModel");
const mongoose = require("mongoose");

exports.createSubcategory = async (req, res, next) => {
  try {
    const { name, description } = req.body;
    const parent = req.body.parent || req.params.catId;
    if (!name || !parent)
      return res
        .status(400)
        .json({ message: "name and parent category are required" });

    if (!mongoose.Types.ObjectId.isValid(parent))
      return res.status(400).json({ message: "Invalid parent category id" });
    const parentCat = await Category.findById(parent);
    if (!parentCat)
      return res.status(404).json({ message: "Parent category not found" });

    const data = { name, description, parent };
    if (req.file) data.image = req.file.filename;

    const sub = await Subcategory.create(data);
    res.status(201).json({ data: sub });
  } catch (err) {
    next(err);
  }
};

exports.listSubcategories = async (req, res, next) => {
  try {
    const filter = {};
    if (req.query.parent) filter.parent = req.query.parent;
    if (req.query.q) filter.name = new RegExp(req.query.q, "i");

    const subcats = await Subcategory.find(filter).populate("parent", "name");
    res.json({ results: subcats.length, data: subcats });
  } catch (err) {
    next(err);
  }
};

exports.getSubcategory = async (req, res, next) => {
  try {
    const { idOrSlug } = req.params;
    let sub;
    if (mongoose.Types.ObjectId.isValid(idOrSlug)) {
      sub = await Subcategory.findById(idOrSlug).populate("parent", "name");
    } else {
      sub = await Subcategory.findOne({ slug: idOrSlug }).populate(
        "parent",
        "name"
      );
    }
    if (!sub) return res.status(404).json({ message: "Subcategory not found" });
    res.json({ data: sub });
  } catch (err) {
    next(err);
  }
};

exports.updateSubcategory = async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id))
      return res.status(400).json({ message: "Invalid id" });

    const allowed = ["name", "description", "parent", "active", "slug"];
    const updates = {};
    for (const k of allowed)
      if (req.body[k] !== undefined) updates[k] = req.body[k];

    if (req.file) updates.image = req.file.filename;

    // if parent provided, ensure exists
    if (updates.parent && !mongoose.Types.ObjectId.isValid(updates.parent)) {
      return res.status(400).json({ message: "Invalid parent id" });
    }
    if (updates.parent) {
      const parentCat = await Category.findById(updates.parent);
      if (!parentCat)
        return res.status(404).json({ message: "Parent category not found" });
    }

    const updated = await Subcategory.findByIdAndUpdate(id, updates, {
      new: true,
      runValidators: true,
    });
    if (!updated)
      return res.status(404).json({ message: "Subcategory not found" });
    res.json({ data: updated });
  } catch (err) {
    next(err);
  }
};

exports.deleteSubcategory = async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id))
      return res.status(400).json({ message: "Invalid id" });

    const sub = await Subcategory.findByIdAndDelete(id);
    if (!sub) return res.status(404).json({ message: "Subcategory not found" });
    res.status(204).send();
  } catch (err) {
    next(err);
  }
};
