const express = require("express");
// IMPORTANT: mergeParams to access :catId from parent route
const router = express.Router({ mergeParams: true });
const subCtrl = require("../controllers/subcategoryController");
const { protect, allowedTo } = require("../middleware/authMiddleware");
const upload = require("../middleware/upload");

// Public read endpoints
router.get("/", subCtrl.setCategoryFilter, subCtrl.getSubcategories);
router.get("/:idOrSlug", subCtrl.getSubcategory);

// Protected admin endpoints (create/update/delete)
router.use(protect, allowedTo("admin"));
router.post(
  "/",
  upload.single("image"),
  subCtrl.setCategoryIdToBody,
  subCtrl.createSubcategory
);
router.patch("/:id", upload.single("image"), subCtrl.updateSubcategory);
router.delete("/:id", subCtrl.deleteSubcategory);

module.exports = router;
