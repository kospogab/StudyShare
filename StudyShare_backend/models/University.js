const mongoose = require("mongoose");

// Polish universities imported from the official RAD-on / POL-on register
// of the Ministry of Science (see scripts/importUniversities.js).
const universitySchema = new mongoose.Schema(
  {
    radonId: {
      type: String,
      required: true,
      unique: true,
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

    // public / private / church
    kind: {
      type: String,
      enum: ["public", "private", "church"],
      required: true,
    },

    // academic (uczelnia akademicka) / vocational (uczelnia zawodowa)
    type: {
      type: String,
      enum: ["academic", "vocational", ""],
      default: "",
    },

    www: {
      type: String,
      default: "",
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
