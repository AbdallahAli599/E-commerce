const express = require("express");
const router = express.Router();
const categoryController = require("../controllers/categoryController");
const { protect, restrictTo } = require("../middleware/authMiddleware");
const upload = require("../middleware/upload");

router
  .route("/")
  .post(
    protect,
    restrictTo("admin"),
    upload.single("image"),
    categoryController.createCategory
  )
  .get(categoryController.getCategories);

router
  .route("/:id")
  .get(categoryController.getCategory)
  .patch(
    protect,
    restrictTo("admin"),
    upload.single("image"),
    categoryController.updateCategory
  )
  .delete(protect, restrictTo("admin"), categoryController.deleteCategory);

module.exports = router;
