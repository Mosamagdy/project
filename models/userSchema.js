const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
  name: String, 
  email: { type: String, required: true, unique: true },
  password: { type: String, required: true },
  gender: String,
  age: Number,
  country: String
});

module.exports = mongoose.model('User', userSchema);