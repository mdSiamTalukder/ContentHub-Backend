const userRoute = require("express").Router();

const {
  getAllUsers,
  updateUser,
  deleteUser,
} = require("../Controllers/authControllers/userControllers");

const { authMiddleware } = require("../middlewares/auth");

userRoute.get("/", getAllUsers);
userRoute.put("/:userId", authMiddleware, updateUser);
userRoute.delete("/:userId", authMiddleware, deleteUser);

module.exports = userRoute;
