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
  .get(categoryController.getAll);

router
  .route("/:id")
  .get(categoryController.getOne)
  .patch(
    protect,
    restrictTo("admin"),
    upload.single("image"),
    categoryController.update
  )
  .delete(protect, restrictTo("admin"), categoryController.delete);

module.exports = router;
