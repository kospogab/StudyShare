const mongoose = require("mongoose");

const postSchema = new mongoose.Schema(
  {
    author: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    title: {
      type: String,
      required: true,
      trim: true,
      maxlength: 200,
    },

    content: {
      type: String,
      required: true,
      trim: true,
      maxlength: 240,
    },

    category: {
      type: String,
      enum: ["question", "exam", "notes"],
      default: "question",
    },

    tags: {
      type: [String],
      default: [],
    },

    file: {
      originalName: {
        type: String,
        default: "",
      },
      fileName: {
        type: String,
        default: "",
      },
      filePath: {
        type: String,
        default: "",
      },
      fileType: {
        type: String,
        default: "",
      },
      fileSize: {
        type: Number,
        default: 0,
      },
    },

    likes: {
      type: Number,
      default: 0,
    },

    likedBy: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
      },
    ],

    comments: [
      {
        author: {
          type: mongoose.Schema.Types.ObjectId,
          ref: "User",
          required: true,
        },

        text: {
          type: String,
          required: true,
          trim: true,
          maxlength: 300,
        },

        file: {
          originalName: {
            type: String,
            default: "",
          },
          fileName: {
            type: String,
            default: "",
          },
          filePath: {
            type: String,
            default: "",
          },
          fileType: {
            type: String,
            default: "",
          },
          fileSize: {
            type: Number,
            default: 0,
          },
        },

        replies: [
          {
            author: {
              type: mongoose.Schema.Types.ObjectId,
              ref: "User",
              required: true,
            },

            text: {
              type: String,
              required: true,
              trim: true,
              maxlength: 300,
            },

            file: {
              originalName: {
                type: String,
                default: "",
              },
              fileName: {
                type: String,
                default: "",
              },
              filePath: {
                type: String,
                default: "",
              },
              fileType: {
                type: String,
                default: "",
              },
              fileSize: {
                type: Number,
                default: 0,
              },
            },

            createdAt: {
              type: Date,
              default: Date.now,
            },
          },
        ],

        createdAt: {
          type: Date,
          default: Date.now,
        },
      },
    ],

    commentsCount: {
      type: Number,
      default: 0,
    },
  },
  {
    timestamps: true,
  },
);

module.exports = mongoose.model("Post", postSchema);
