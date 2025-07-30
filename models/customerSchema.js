// import mongoose from "mongoose";

// const customerSchema = new mongoose.Schema({
//   firstName: { type: String, required: true, trim: true },
//   lastName:  { type: String, required: true, trim: true },
//   email:     { type: String, required: true, unique: true, lowercase: true },
//   country:   { type: String, enum: ["Egypt", "Canada", "Kuwait"], required: true },
//   phoneNumber: { type: String, required: true },
//   age:       { type: Number, required: true, min: 1 },
//   gender:    { type: String, enum: ["Male", "Female", "Other", "Prefer not to say"], required: true },
// }, { timestamps: true });

// // مهم: تصدير الـ model
// const Customer = mongoose.model("Customer", customerSchema);
// export default Customer;

const mongoose = require("mongoose");
const Schema = mongoose.Schema;
const customerSchema = new mongoose.Schema({
  firstName: String,
  lastName: String,
  email: String,
  phoneNumber: String,
  country: String,
  age: {
    type: Number,
    min: 0
  },
  gender: {
    type: String,
    enum: ["Male", "Female", "Other"],
    default: "Other"
  }
}, { timestamps: true });

const Customer = mongoose.model("Customer", customerSchema);
module.exports = Customer;