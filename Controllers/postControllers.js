const Post = require("../models/postModels");

// Create Post
exports.createPost = async (req, res) => {
  try {
    const newPost = new Post({
      title: req.body.title,
      body: req.body.body,
      username: req.body.username,
      category: req.body.category,
      photo: req.body.photo,
    });

    const savedPost = await newPost.save();

    res.status(201).json({
      message: "Post created successfully",
      post: savedPost,
    });
  } catch (error) {
    res.status(400).json({
      message: error.message,
    });
  }
};

// Get All Posts
exports.getAllPosts = async (req, res) => {
  const { username, category } = req.query;
  try {
    let posts;

    if (username) {
      posts = await Post.find({ username });
    } else if (category) {
      posts = await Post.find({ category: { $in: [category] } });
    } else {
      posts = await Post.find();
    }

    res.status(200).json({
      message: "Posts retrieved successfully",
      posts: posts,
    });
  } catch (error) {
    res.status(500).json({
      message: "Failed to retrieve posts",
      error: error.message,
    });
  }
};

//update post
exports.updatePost = async (req, res) => {
  try {
    const postId = req.params.postId;

    const post = await Post.findById(postId);

    if (!post) {
      return res.status(404).json({
        message: "Post not found",
      });
    }

    // Ownership check: only the author can update the post
    if (post.username !== req.user.username) {
      return res.status(403).json({
        message: "Not authorized to update this post",
      });
    }

    const updatedData = { ...req.body };
    delete updatedData.username;

    const updatedPost = await Post.findByIdAndUpdate(postId, updatedData, {
      new: true,
    });

    res.status(200).json({
      message: "Post updated successfully",
      post: updatedPost,
    });
  } catch (error) {
    res.status(400).json({
      message: error.message,
    });
  }
};

//delete post
exports.deletePost = async (req, res) => {
  try {
    const postId = req.params.postId;

    const post = await Post.findById(postId);

    if (!post) {
      return res.status(404).json({
        message: "Post not found",
      });
    }

    // Ownership check: only the author can delete the post
    if (post.username !== req.user.username) {
      return res.status(403).json({
        message: "Not authorized to delete this post",
      });
    }

    const deletedPost = await Post.findByIdAndDelete(postId);

    res.status(200).json({
      message: "Post deleted successfully",
      post: deletedPost,
    });
  } catch (error) {
    res.status(400).json({
      message: error.message,
    });
  }
};

//get single post
exports.getSinglePost = async (req, res) => {
  try {
    const postId = req.params.postId;

    const post = await Post.findById(postId);

    if (!post) {
      return res.status(404).json({
        message: "Post not found",
      });
    }

    res.status(200).json({
      message: "Post retrieved successfully",
      post: post,
    });
  } catch (error) {
    res.status(400).json({
      message: error.message,
    });
  }
};
