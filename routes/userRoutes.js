const express = require("express");
const userController = require("../controllers/userController");
const authMiddleware = require("../middleware/authMiddleware");
const router = express.Router();

// Protect all routes after this middleware
router.use(authMiddleware.protect);

// User profile routes
router.get("/getMe", userController.getLoggedUserData, userController.getUser);
router.put("/updateMe", userController.updateLoggedUserData);
router.put("/changeMyPassword", userController.updateLoggedUserPassword);
router.delete("/deleteMe", userController.deleteLoggedUserData);

// Admin routes
router.use(authMiddleware.allowedTo("admin"));

router.put("/changePassword/:id", userController.changeUserPassword);

router.route("/").get(userController.getUsers).post(userController.createUser);

router
  .route("/:id")
  .get(userController.getUser)
  .put(userController.updateUser)
  .delete(userController.deleteUser);

module.exports = router;
