const express = require("express");
const couponController = require("../controllers/couponController");
const { protect, allowedTo } = require("../middleware/authMiddleware");

const router = express.Router();

router
  .route("/")
  .post(protect, allowedTo("admin"), couponController.createCoupon)
  .get(couponController.listCoupons);

router
  .route("/:id")
  .get(couponController.getCoupon)
  .put(protect, allowedTo("admin"), couponController.updateCoupon)
  .delete(protect, allowedTo("admin"), couponController.deleteCoupon);

module.exports = router;
