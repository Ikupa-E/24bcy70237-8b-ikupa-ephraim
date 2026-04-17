import createError from "http-errors";
import argon2 from "argon2";
import jwt from "jsonwebtoken";
import User from "../models/user.model.js";

const signToken = (payload) => {
  return jwt.sign(payload, process.env.JWT_SECRET, { expiresIn: process.env.JWT_EXPIRES_IN || "5m" });
};

export const register = async (req, res, next) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) throw createError(400, "Email and password are required");

    const existing = await User.findOne({ email });
    if (existing) throw createError(409, "User already exists");

    const hashed = await argon2.hash(password);
    const user = await User.create({ email, password: hashed });

    res.status(201).json({ success: true, user: { id: user._id, email: user.email } });
  } catch (err) {
    next(err);
  }
};

export const login = async (req, res, next) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) throw createError(400, "Email and password are required");

    const user = await User.findOne({ email });
    if (!user) throw createError(401, "Invalid credentials");

    const valid = await argon2.verify(user.password, password);
    if (!valid) throw createError(401, "Invalid credentials");

    const token = signToken({ sub: user._id, email: user.email });

    res.json({ success: true, token });
  } catch (err) {
    next(err);
  }
};

export default { register, login };
