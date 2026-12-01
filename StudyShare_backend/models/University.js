const mongoose = require("mongoose");

const universitySchema = new mongoose.Schema(
  {
    radonId: {
      type: String,
      required: true,
      unique: true,
    },

    regon: {
      type: String,
      default: "",
    },

    name: {
      type: String,
      required: true,
      trim: true,
    },

    city: {
      type: String,
      default: "",
    },

    voivodeship: {
      type: String,
      default: "",
    },

    kind: {
      type: String,
      enum: ["public", "private", "church"],
      required: true,
    },

    type: {
      type: String,
      enum: ["academic", "vocational", ""],
      default: "",
    },

    www: {
      type: String,
      default: "",
    },

    logo: {
      type: String,
      default: "",
    },

    photo: {
      type: String,
      default: "",
    },

    photoCredit: {
      author: { type: String, default: "" },
      license: { type: String, default: "" },
      url: { type: String, default: "" },
    },

    sourceUpdatedAt: {
      type: Date,
    },
  },
  {
    timestamps: true,
  },
);

module.exports = mongoose.model("University", universitySchema);
