const express = require("express");
// IMPORTANT: mergeParams to access :catId from parent route
const router = express.Router({ mergeParams: true });
const subCtrl = require("../controllers/subcategoryController");
const { protect, restrictTo } = require("../middleware/authMiddleware");
const upload = require("../middleware/upload");

// Public read endpoints
router.get("/", subCtrl.listSubcategories);
router.get("/:idOrSlug", subCtrl.getSubcategory);

// Protected admin endpoints (create/update/delete)
router.post(
  "/",
  protect,
  restrictTo("admin"),
  upload.single("image"),
  subCtrl.createSubcategory
);
router.patch(
  "/:id",
  protect,
  restrictTo("admin"),
  upload.single("image"),
  subCtrl.updateSubcategory
);
router.delete("/:id", protect, restrictTo("admin"), subCtrl.deleteSubcategory);

module.exports = router;
