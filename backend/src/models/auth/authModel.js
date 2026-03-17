const mongoose = require("mongoose");
const jwt = require("jsonwebtoken");
const bcrypt = require("bcryptjs");
require("dotenv").config();

const authSchema = new mongoose.Schema(
  {
    name: {
      type: String,
    },
    email: {
      type: String,
      // unique: true,
      required: true,
    },
    phoneNumber: {
      type: String,
      // unique: true,
      // required:true,
    },
    type: {
      type: String,
      enum: ["SuperAdmin", "SuperAdmin2", "Admin", "Admin2"],
    },
    branch: {
      type: String,
    },
    planId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Subscription",
    },
    startDate: {
      type: Date,
    },
    endDate: {
      type: Date,
    },
    isActive: {
      type: Boolean,
    },
    admin_created_by: {
      // Who create admin (superAdmin or extra superadmin id))
      type: mongoose.Schema.Types.ObjectId,
      ref: "auth",
    },
    master_admin_id: {
      // main super admin's id
      //for extra super admin
      type: mongoose.Schema.Types.ObjectId,
      ref: "auth",
    },
    main_admin_id: {
      // main admin's id
      //for extra admin
      type: mongoose.Schema.Types.ObjectId,
      ref: "auth",
    },
    super_admin_id: {
      // SuperAdmin's id
      // for admin and admin2
      type: mongoose.Schema.Types.ObjectId,
      ref: "auth",
    },
    password: {
      type: String,
      required: true,
    },
    plainPassword: {
      type: String,
    },
    logo: {
      type: String,
    },
    whatsapp_token: {
      type: String,
    },
    facebookAppId: {
      type: String,
    },
    registeredNumber: {
      type: String,
    },
    wabaId: {
      type: String,
    },
    phoneNumberId: {
      type: String,
    },
    token: {
      type: String,
    },
    otp: {
      type: String,
    },
  },
  { timestamps: true }
);

// Hash password before saving
authSchema.pre("save", async function (next) {
  if (this.isModified("password")) {
    this.plainPassword = this.password; // Save plain password
    const salt = await bcrypt.genSalt(10);
    this.password = await bcrypt.hash(this.password, salt); // Save hashed password
  }
  next();
});

// Method to compare password
authSchema.methods.comparePassword = function (enteredPassword) {
  return bcrypt.compare(enteredPassword, this.password);
};

// Method to generate JWT token
authSchema.methods.generateToken = function () {
  const payload = { id: this._id, email: this.email };
  const secretKey = process.env.JSON_PRIVATE_KEY;
  this.token = jwt.sign(payload, secretKey);
};

const AuthModel = mongoose.model("auth", authSchema);

module.exports = AuthModel;
