const express = require("express");
const router = express.Router();
const brandController = require("../controllers/brandController");
const { protect, restrictTo } = require("../middleware/authMiddleware");
const upload = require("../middleware/upload");

// public
router.get("/", brandController.listBrands);
router.get("/:idOrSlug", brandController.getBrand);

// admin only
router.use(protect);
router.use(restrictTo("admin"));

router.post("/", upload.single("image"), brandController.createBrand);
router.patch("/:id", upload.single("image"), brandController.updateBrand);
router.delete("/:id", brandController.deleteBrand);

module.exports = router;
