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
  .get(productController.getProducts);

router
  .route("/:id")
  .get(productController.getProduct)
  .patch(
    protect,
    restrictTo("admin"),
    cpUpload,
    productController.updateProduct
  )
  .delete(protect, restrictTo("admin"), productController.deleteProduct);

module.exports = router;
