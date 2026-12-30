const postRoute = require("express").Router();

const {
  createPost,
  getAllPosts,
  updatePost,
  deletePost,
  getSinglePost,
} = require("../Controllers/postControllers");

const { authMiddleware } = require("../middlewares/auth");

// Create Post
postRoute.post("/", authMiddleware, createPost);
postRoute.get("/", getAllPosts);
postRoute.get("/:postId", authMiddleware, getSinglePost);
postRoute.put("/:postId", authMiddleware, updatePost);
postRoute.delete("/:postId", authMiddleware, deletePost);

module.exports = postRoute;
