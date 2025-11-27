const express = require("express");
const wishListController = require("../controllers/wishlistController");
const { protect } = require("../middleware/authMiddleware");

const router = express.Router();

// Protect all routes - must be logged in
router.use(protect);

router
  .route("/")
  .post(wishListController.addProductToWishlist)
  .get(wishListController.getLoggedUserWishlist);

router.delete("/:productId", wishListController.removeProductFromWishlist);

module.exports = router;
