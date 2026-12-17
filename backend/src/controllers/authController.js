import jwt from 'jsonwebtoken';
import User from '../models/User.js';

const generateToken = (id) =>
  jwt.sign(
    { id },
    process.env.JWT_SECRET,
    { expiresIn: '30d' }
  );

export const register = async (req, res) => {

  try {

    const {
      name,
      email,
      password
    } = req.body;

    if (!name || !email || !password) {

      return res.status(400).json({
        message: 'All fields are required'
      });

    }

    // PASSWORD SECURITY

    if (password.length < 8) {

      return res.status(400).json({
        message:
          'Password must be at least 8 characters'
      });

    }

    if (!/[A-Z]/.test(password)) {

      return res.status(400).json({
        message:
          'Password must contain at least one uppercase letter'
      });

    }

    if (!/[0-9]/.test(password)) {

      return res.status(400).json({
        message:
          'Password must contain at least one number'
      });

    }

    const exists =
      await User.findOne({ email });

    if (exists) {

      return res.status(409).json({
        message:
          'Email already registered'
      });

    }

    const user =
      await User.create({
        name,
        email,
        password
      });

    res.status(201).json({

      token:
        generateToken(user._id),

      user: {
        id: user._id,
        name: user.name,
        email: user.email
      }

    });

  } catch (error) {

    res.status(500).json({
      message: error.message
    });

  }

};

export const login = async (req, res) => {

  try {

    const {
      email,
      password
    } = req.body;

    const user =
      await User.findOne({ email });

    if (
      !user ||
      !(await user.matchPassword(password))
    ) {

      return res.status(401).json({
        message:
          'Invalid email or password'
      });

    }

    res.json({

      token:
        generateToken(user._id),

      user: {
        id: user._id,
        name: user.name,
        email: user.email
      }

    });

  } catch (error) {

    res.status(500).json({
      message: error.message
    });

  }

};

export const profile = async (req, res) => {

  res.json({
    user: req.user
  });

};