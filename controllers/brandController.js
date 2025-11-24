const Brand = require("../models/brandModel");
const mongoose = require("mongoose");

exports.createBrand = async (req, res, next) => {
  try {
    const { name, description } = req.body;
    if (!name) return res.status(400).json({ message: "Name is required" });

    const data = { name, description };
    if (req.file) data.image = req.file.filename;

    const brand = await Brand.create(data);
    res.status(201).json({ data: brand });
  } catch (err) {
    next(err);
  }
};

exports.listBrands = async (req, res, next) => {
  try {
    const filter = {};
    if (req.query.q) filter.name = new RegExp(req.query.q, "i");
    if (req.query.active) filter.active = req.query.active === "true";

    const brands = await Brand.find(filter).sort({ createdAt: -1 });
    res.json({ results: brands.length, data: brands });
  } catch (err) {
    next(err);
  }
};

exports.getBrand = async (req, res, next) => {
  try {
    const { idOrSlug } = req.params;
    let brand;
    if (mongoose.Types.ObjectId.isValid(idOrSlug)) {
      brand = await Brand.findById(idOrSlug);
    } else {
      brand = await Brand.findOne({ slug: idOrSlug });
    }
    if (!brand) return res.status(404).json({ message: "Brand not found" });
    res.json({ data: brand });
  } catch (err) {
    next(err);
  }
};

exports.updateBrand = async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id))
      return res.status(400).json({ message: "Invalid id" });

    const allowed = ["name", "description", "active", "slug"];
    const updates = {};
    for (const k of allowed)
      if (req.body[k] !== undefined) updates[k] = req.body[k];

    if (req.file) updates.image = req.file.filename;

    const updated = await Brand.findByIdAndUpdate(id, updates, {
      new: true,
      runValidators: true,
    });
    if (!updated) return res.status(404).json({ message: "Brand not found" });
    res.json({ data: updated });
  } catch (err) {
    if (err.code === 11000)
      return res.status(400).json({ message: "Brand name already exists" });
    next(err);
  }
};

exports.deleteBrand = async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id))
      return res.status(400).json({ message: "Invalid id" });

    const brand = await Brand.findByIdAndDelete(id);
    if (!brand) return res.status(404).json({ message: "Brand not found" });
    res.status(204).send();
  } catch (err) {
    next(err);
  }
};
