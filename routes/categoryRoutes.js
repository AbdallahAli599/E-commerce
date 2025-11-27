const express = require("express");
const router = express.Router();
const categoryController = require("../controllers/categoryController");
const { protect, allowedTo } = require("../middleware/authMiddleware");
const upload = require("../middleware/upload");

router
  .route("/")
  .post(
    protect,
    allowedTo("admin"),
    upload.single("image"),
    categoryController.createCategory
  )
  .get(categoryController.getCategories);

router
  .route("/:id")
  .get(categoryController.getCategory)
  .patch(
    protect,
    allowedTo("admin"),
    upload.single("image"),
    categoryController.updateCategory
  )
  .delete(protect, allowedTo("admin"), categoryController.deleteCategory);

module.exports = router;
