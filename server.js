require("dotenv").config({ path: "./config.env" });
const express = require("express");
const cors = require("cors");
const connectDB = require("./config/db");

const app = express();
connectDB();

app.use(cors());
app.use(express.json()); // parse JSON bodies

// serve static files from uploads directory
app.use("/uploads", express.static("uploads"));

// routes
app.use("/api/v1/auth", require("./routes/authRoutes"));
app.use("/api/v1/categories", require("./routes/categoryRoutes"));
app.use("/api/v1/products", require("./routes/productRoutes"));
app.use(
  "/api/v1/categories/:catId/subcategories",
  require("./routes/subcategoryRoutes")
);
app.use("/api/v1/subcategories", require("./routes/subcategoryRoutes"));
app.use("/api/v1/brands", require("./routes/brandRoutes"));
app.use(
  "/api/v1/products/:productId/reviews",
  require("./routes/reviewRoutes")
);
app.use("/api/v1/reviews", require("./routes/reviewRoutes"));
app.use("/api/v1/wishlist", require("./routes/wishlistRoutes"));
app.use("/api/v1/cart", require("./routes/cartRoutes"));
app.use("/api/v1/coupons", require("./routes/couponRoutes"));
app.use("/api/v1/users", require("./routes/userRoutes"));
app.use("/api/v1/orders", require("./routes/orderRoutes"));
// global error handler (simple)
app.use((err, req, res, next) => {
  console.error(err);
  res
    .status(err.statusCode || 500)
    .json({ status: "error", message: err.message || "Server Error" });
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
