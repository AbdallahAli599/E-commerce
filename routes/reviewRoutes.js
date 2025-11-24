const express = require("express");
const router = express.Router({ mergeParams: true });
const reviewController = require("../controllers/reviewController");
const { protect } = require("../middleware/authMiddleware");

router.get("/", reviewController.listReviews);
router.get("/:id", reviewController.getReview);

router.use(protect); // protect all routes below

router.post("/", reviewController.createReview);

// restict update/delete to review owner or admin in controller

router.patch("/:id", reviewController.updateReview);

router.delete("/:id", reviewController.deleteReview);

module.exports = router;
