const category = require("express").Router();

const {
  createCategory,
  getAllCategories,
  updateCategory,
  deleteCategory,
} = require("../Controllers/authControllers/categoryControllers");

// Create Category
category.post("/", createCategory);

// Get all categories
category.get("/", getAllCategories);

// Update category
category.put("/:categoryId", updateCategory);

// Delete category
category.delete("/:categoryId", deleteCategory);

module.exports = category;
