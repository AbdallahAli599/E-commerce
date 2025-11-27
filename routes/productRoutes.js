const express = require("express");
const router = express.Router();
const productController = require("../controllers/productController");
const { protect, allowedTo } = require("../middleware/authMiddleware");
const upload = require("../middleware/upload");

// multer fields example:
const cpUpload = upload.fields([
  { name: "imageCover", maxCount: 1 },
  { name: "images", maxCount: 5 },
]);

router
  .route("/")
  .post(protect, allowedTo("admin"), cpUpload, productController.createProduct)
  .get(productController.getProducts);

router
  .route("/:id")
  .get(productController.getProduct)
  .patch(protect, allowedTo("admin"), cpUpload, productController.updateProduct)
  .delete(protect, allowedTo("admin"), productController.deleteProduct);

module.exports = router;
