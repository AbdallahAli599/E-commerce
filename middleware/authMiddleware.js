const jwt = require("jsonwebtoken");
const asyncHandler = require("express-async-handler");
const ApiError = require("../utils/apiError");
const User = require("../models/userModel");

// @desc   Protect routes - Verify user is logged in
exports.protect = asyncHandler(async (req, res, next) => {
  // 1) Check if token exists in headers
  let token;
  if (
    req.headers.authorization &&
    req.headers.authorization.startsWith("Bearer")
  ) {
    token = req.headers.authorization.split(" ")[1];
  }

  if (!token) {
    return next(
      new ApiError("You are not logged in. Please login to get access", 401)
    );
  }

  // 2) Verify token (check if token is valid and not expired)
  const decoded = jwt.verify(token, process.env.JWT_SECRET);

  // 3) Check if user still exists
  const currentUser = await User.findById(decoded.userId);
  if (!currentUser) {
    return next(
      new ApiError("The user that belongs to this token no longer exists", 401)
    );
  }

  // 4) Check if user is active
  if (!currentUser.active) {
    return next(new ApiError("This account has been deactivated", 401));
  }

  // 5) Check if user changed password after token was issued
  if (currentUser.passwordChangedAt) {
    const passChangedTimestamp = parseInt(
      currentUser.passwordChangedAt.getTime() / 1000,
      10
    );

    // Password changed after token was created (Error)
    if (passChangedTimestamp > decoded.iat) {
      return next(
        new ApiError(
          "User recently changed their password. Please login again",
          401
        )
      );
    }
  }

  // 6) Grant access to protected route
  req.user = currentUser;
  next();
});

// @desc   Authorization (Check user permissions)
exports.allowedTo = (...roles) =>
  asyncHandler(async (req, res, next) => {
    // Check if user role is allowed to access this route
    if (!roles.includes(req.user.role)) {
      return next(
        new ApiError("You do not have permission to perform this action", 403)
      );
    }
    next();
  });
