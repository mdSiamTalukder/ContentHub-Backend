const { test, beforeEach, afterEach } = require("node:test");
const assert = require("node:assert/strict");

const Post = require("../models/postModels");
const {
  createPost,
  updatePost,
  deletePost,
} = require("../Controllers/postControllers");

const makeRes = () => {
  const res = {
    statusCode: null,
    payload: null,
    status(code) {
      this.statusCode = code;
      return this;
    },
    json(payload) {
      this.payload = payload;
      return this;
    },
  };
  return res;
};

const originals = {};
let capturedDoc = null;

beforeEach(() => {
  capturedDoc = null;

  originals.save = Post.prototype.save;
  originals.findById = Post.findById;
  originals.findByIdAndUpdate = Post.findByIdAndUpdate;
  originals.findByIdAndDelete = Post.findByIdAndDelete;

  Post.prototype.save = async function () {
    capturedDoc = this;
    return this;
  };

  Post.findById = async () => capturedDoc;
  Post.findByIdAndUpdate = async (id, data) => {
    if (capturedDoc) {
      Object.assign(capturedDoc, data);
    }
    return capturedDoc;
  };
  Post.findByIdAndDelete = async () => {
    const deleted = capturedDoc;
    capturedDoc = null;
    return deleted;
  };
});

afterEach(() => {
  Post.prototype.save = originals.save;
  Post.findById = originals.findById;
  Post.findByIdAndUpdate = originals.findByIdAndUpdate;
  Post.findByIdAndDelete = originals.findByIdAndDelete;
});

test("authenticated user can create a post", async () => {
  const req = {
    user: { username: "alice" },
    body: {
      title: "Hello",
      body: "World",
      category: ["news"],
      photo: "/images/1.png",
    },
  };
  const res = makeRes();

  await createPost(req, res);

  assert.equal(res.statusCode, 201);
  assert.equal(res.payload.message, "Post created successfully");
  assert.ok(capturedDoc, "post should be saved");
  assert.equal(capturedDoc.username, "alice");
});

test("submitted username cannot override the authenticated user's identity", async () => {
  const req = {
    user: { username: "alice" },
    body: {
      title: "Spoof",
      body: "Trying to post as someone else",
      username: "mallory",
      photo: "/images/2.png",
    },
  };
  const res = makeRes();

  await createPost(req, res);

  assert.equal(res.statusCode, 201);
  assert.ok(capturedDoc, "post should be saved");
  assert.equal(capturedDoc.username, "alice");
  assert.notEqual(capturedDoc.username, "mallory");
});

test("owner can update their own post", async () => {
  capturedDoc = new Post({
    title: "Own post",
    body: "Original body",
    username: "alice",
    photo: "/images/3.png",
  });

  const req = {
    user: { username: "alice" },
    params: { postId: "64b000000000000000000001" },
    body: { title: "Own post (edited)" },
  };
  const res = makeRes();

  await updatePost(req, res);

  assert.equal(res.statusCode, 200);
  assert.equal(res.payload.message, "Post updated successfully");
  assert.equal(res.payload.post.title, "Own post (edited)");
});

test("owner can delete their own post", async () => {
  capturedDoc = new Post({
    title: "Own post",
    body: "Original body",
    username: "alice",
    photo: "/images/4.png",
  });

  const req = {
    user: { username: "alice" },
    params: { postId: "64b000000000000000000002" },
  };
  const res = makeRes();

  await deletePost(req, res);

  assert.equal(res.statusCode, 200);
  assert.equal(res.payload.message, "Post deleted successfully");
  assert.equal(capturedDoc, null, "post should be deleted");
});

test("another user receives 403 when attempting to update the post", async () => {
  capturedDoc = new Post({
    title: "Alice's post",
    body: "Original body",
    username: "alice",
    photo: "/images/5.png",
  });

  const req = {
    user: { username: "mallory" },
    params: { postId: "64b000000000000000000003" },
    body: { title: "Hijacked" },
  };
  const res = makeRes();

  await updatePost(req, res);

  assert.equal(res.statusCode, 403);
  assert.equal(res.payload.message, "Not authorized to update this post");
  assert.equal(capturedDoc.title, "Alice's post", "post must remain unchanged");
});

test("another user receives 403 when attempting to delete the post", async () => {
  capturedDoc = new Post({
    title: "Alice's post",
    body: "Original body",
    username: "alice",
    photo: "/images/6.png",
  });

  const req = {
    user: { username: "mallory" },
    params: { postId: "64b000000000000000000004" },
  };
  const res = makeRes();

  await deletePost(req, res);

  assert.equal(res.statusCode, 403);
  assert.equal(res.payload.message, "Not authorized to delete this post");
  assert.ok(capturedDoc, "post must not be deleted");
});
