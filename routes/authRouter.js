const { singUp, login } = require("../Controllers/authControllers/singUp");

const authRouter = require("express").Router();

authRouter.post("/signup", singUp);
authRouter.post("/login", login);

module.exports = authRouter;
