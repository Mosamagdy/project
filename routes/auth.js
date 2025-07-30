const express = require('express');
const router = express.Router();
const User = require('../models/userSchema');
const bcrypt = require('bcrypt');

// ✅ Register route
router.get('/register', (req, res) => {
  res.render('auth/register');
});

router.post('/register', async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).send("❗️Email and password are required.");
    }

    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(409).send("⚠️ Email already exists.");
    }

    const hash = await bcrypt.hash(password, 10);
    await User.create({ email, password: hash });

    res.redirect('/login');
  } catch (error) {
    console.error("Registration error:", error);
    res.status(500).send("Error during registration.");
  }
});

// ✅ Login route
router.get('/login', (req, res) => {
  res.render('auth/login');
});

router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;

    const user = await User.findOne({ email });
    if (!user) {
      return res.status(400).send("❌ Email not found.");
    }

    const match = await bcrypt.compare(password, user.password);
    if (!match) {
      return res.status(400).send("❌ Incorrect password.");
    }

    // لاحقًا تقدر تضيف session أو redirect هنا
    res.send("✅ Logged in successfully");
  } catch (error) {
    console.error("Login error:", error);
    res.status(500).send("Error during login.");
  }
});

module.exports = router;