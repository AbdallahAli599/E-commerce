const User = require("../models/userModel");
const jwt = require("jsonwebtoken");

const signToken = (id) =>
  jwt.sign({ id }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN,
  });

exports.signup = async (req, res, next) => {
  try {
    const { name, email, password, passwordConfirm, phone, role } = req.body;
    if (password !== passwordConfirm)
      return res.status(400).json({ message: "Passwords do not match" });
    const user = await User.create({ name, email, password, phone, role });
    const token = signToken(user._id);
    res
      .status(201)
      .json({
        token,
        data: { user: { id: user._id, name: user.name, email: user.email } },
      });
  } catch (err) {
    next(err);
  }
};

exports.login = async (req, res, next) => {
  try {
    const { email, password } = req.body;
    if (!email || !password)
      return res
        .status(400)
        .json({ message: "Please provide email and password" });
    const user = await User.findOne({ email }).select("+password");
    if (!user || !(await user.comparePassword(password)))
      return res.status(401).json({ message: "Incorrect credentials" });
    const token = signToken(user._id);
    res.json({ token });
  } catch (err) {
    next(err);
  }
};
