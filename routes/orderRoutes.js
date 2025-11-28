const express = require("express");
const {
  createCashOrder,
  findAllOrders,
  findSpecificOrder,
  filterOrderForLoggedUser,
  updateOrderToPaid,
  updateOrderToDelivered,
  checkoutSession,
} = require("../controllers/orderController");

const authMiddleware = require("../middleware/authMiddleware");

const router = express.Router();

// Protect all routes - must be logged in
router.use(authMiddleware.protect);

// Get checkout session - must be user
router.get(
  "/checkout-session/:cartId",
  authMiddleware.allowedTo("user"),
  checkoutSession
);

router
  .route("/:cartId")
  .post(authMiddleware.allowedTo("user"), createCashOrder);

router.get(
  "/",
  authMiddleware.allowedTo("user", "admin"),
  filterOrderForLoggedUser,
  findAllOrders
);

router.get("/:id", findSpecificOrder);

// Admin only routes
router.put("/:id/pay", authMiddleware.allowedTo("admin"), updateOrderToPaid);

router.put(
  "/:id/deliver",
  authMiddleware.allowedTo("admin"),
  updateOrderToDelivered
);

module.exports = router;
