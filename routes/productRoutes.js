const express = require("express");
const router = express.Router();
const productController = require("../controllers/productController");
const { protect, restrictTo } = require("../middleware/authMiddleware");
const upload = require("../middleware/upload");

// multer fields example:
const cpUpload = upload.fields([
  { name: "imageCover", maxCount: 1 },
  { name: "images", maxCount: 5 },
]);

router
  .route("/")
  .post(protect, restrictTo("admin"), cpUpload, productController.createProduct)
  .get(productController.getAll);

router
  .route("/:id")
  .get(productController.getOne)
  .patch(protect, restrictTo("admin"), cpUpload, productController.update)
  .delete(protect, restrictTo("admin"), productController.delete);

module.exports = router;
