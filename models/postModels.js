const mongoose = require("mongoose");

const postSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      trim: true,
      required: true,
      unique: true,
    },

    body: {
      type: String,
      required: true,
    },
    username: {
      type: String,
      trim: true,
      default: "admin",
    },
    category: {
      type: Array,
      trim: true,
      required: false,
    },
    photo: {
      required: true,
      type: String,
    },
  },
  { timestamps: true },
);

const Post = mongoose.model("Post", postSchema);

module.exports = Post;
