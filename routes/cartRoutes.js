const express = require("express");
const cartController = require("../controllers/cartController");
const { protect } = require("../middleware/authMiddleware");

const router = express.Router();

// Protect all routes - must be logged in
router.use(protect);

router
  .route("/")
  .post(cartController.addProductToCart)
  .get(cartController.getLoggedUserCart)
  .delete(cartController.clearCart);

router.put("/applyCoupon", cartController.applyCoupon);

router
  .route("/:itemId")
  .put(cartController.updateCartItemQuantity)
  .delete(cartController.removeSpecificCartItem);

module.exports = router;
