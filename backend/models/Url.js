const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");

const urlSchema = new mongoose.Schema({
  originalUrl: {
    type: String,
    required: true,
    trim: true
  },
  shortCode: {
    type: String,
    required: true,
    unique: true,
    index: true
  },
  customAlias: {
    type: String,
    trim: true
  },
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true,
    index: true
  },
  clicks: {
    type: Number,
    default: 0
  },
  analytics: [
    {
      ip: String,
      country: String,
      device: String,
      timestamp: {
        type: Date,
        default: Date.now
      }
    }
  ],
  expiryDate: {
    type: Date
  },
  password: {
    type: String
  },
  createdAt: {
    type: Date,
    default: Date.now,
    index: true
  }
});

urlSchema.pre("save", async function (next) {
  if (this.password && this.isModified("password")) {
    const salt = await bcrypt.genSalt(10);
    this.password = await bcrypt.hash(this.password, salt);
  }
  next();
});

urlSchema.methods.matchPassword = async function (enteredPassword) {
  if (!this.password) return true;
  return await bcrypt.compare(enteredPassword, this.password);
};

module.exports = mongoose.model("Url", urlSchema);
