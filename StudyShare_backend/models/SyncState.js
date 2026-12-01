const mongoose = require("mongoose");

const syncStateSchema = new mongoose.Schema(
  {
    key: {
      type: String,
      required: true,
      unique: true,
    },

    lastRunAt: {
      type: Date,
      required: true,
    },

    lastResult: {
      type: String,
      default: "",
    },
  },
  {
    timestamps: true,
  },
);

module.exports = mongoose.model("SyncState", syncStateSchema);
