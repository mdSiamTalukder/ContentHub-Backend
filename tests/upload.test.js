const { test, beforeEach, afterEach } = require("node:test");
const assert = require("node:assert/strict");

const cloudinaryConfig = require("../config/cloudinary");
const { uploadImage } = require("../Controllers/uploadControllers");
const { fileFilter } = require("../middlewares/upload");
const { uploadErrorHandler } = require("../middlewares/uploadErrorHandler");
const multer = require("multer");

const SECURE_URL = "https://res.cloudinary.com/demo/image/upload/sample.jpg";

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

const makeReq = (file) => ({ file });

let originalUploadBuffer;
let originalConsoleError;
let loggedErrors;

beforeEach(() => {
  originalUploadBuffer = cloudinaryConfig.uploadBuffer;
  originalConsoleError = console.error;
  loggedErrors = [];
  console.error = (...args) => {
    loggedErrors.push(args);
  };
});

afterEach(() => {
  cloudinaryConfig.uploadBuffer = originalUploadBuffer;
  console.error = originalConsoleError;
});

test("upload returns Cloudinary secure_url in the frontend imageUrl field", async () => {
  let receivedBuffer = null;
  cloudinaryConfig.uploadBuffer = async (buffer) => {
    receivedBuffer = buffer;
    return { secure_url: SECURE_URL };
  };

  const req = makeReq({
    fieldname: "image",
    originalname: "photo.png",
    mimetype: "image/png",
    size: 1024,
    buffer: Buffer.from("fake-image-data"),
  });
  const res = makeRes();

  await uploadImage(req, res);

  assert.equal(res.statusCode, 200);
  assert.equal(res.payload.message, "File uploaded successfully");
  assert.equal(res.payload.imageUrl, SECURE_URL);
  assert.equal(res.payload.file.url, SECURE_URL);
  assert.equal(res.payload.file.originalname, "photo.png");
  assert.ok(Buffer.isBuffer(receivedBuffer));
});

test("upload rejects request with no file", async () => {
  const res = makeRes();

  await uploadImage(makeReq(undefined), res);

  assert.equal(res.statusCode, 400);
  assert.equal(res.payload.message, "No image file provided");
});

test("upload handles Cloudinary errors without exposing secrets", async () => {
  cloudinaryConfig.uploadBuffer = async () => {
    const error = new Error("Invalid api_secret");
    error.name = "Error";
    error.http_code = 401;
    throw error;
  };

  const req = makeReq({
    fieldname: "image",
    originalname: "photo.png",
    mimetype: "image/png",
    size: 1024,
    buffer: Buffer.from("fake-image-data"),
  });
  const res = makeRes();

  await uploadImage(req, res);

  assert.equal(res.statusCode, 500);
  assert.equal(res.payload.message, "Image upload failed. Please try again.");
  assert.ok(
    !JSON.stringify(res.payload).includes("api_secret"),
    "response must not contain credentials",
  );
  assert.equal(loggedErrors.length, 1, "error must be logged server-side");
  assert.equal(loggedErrors[0][0], "UPLOAD ERROR:");
  assert.equal(loggedErrors[0][1].http_code, 401);
});

test("fileFilter accepts allowed image types", (t, done) => {
  fileFilter({}, { mimetype: "image/png" }, (err, accept) => {
    assert.equal(err, null);
    assert.equal(accept, true);
    done();
  });
});

test("fileFilter rejects non-image types with a 400 error", (t, done) => {
  fileFilter({}, { mimetype: "application/pdf" }, (err, accept) => {
    assert.ok(err instanceof Error);
    assert.equal(err.status, 400);
    assert.equal(accept, undefined);
    done();
  });
});

test("uploadErrorHandler maps Multer file size errors to 400", () => {
  const err = new multer.MulterError("LIMIT_FILE_SIZE");
  const res = makeRes();

  uploadErrorHandler(err, { path: "/api/upload" }, res, () => {
    assert.fail("should not call next");
  });

  assert.equal(res.statusCode, 400);
  assert.equal(res.payload.message, "Image must be 5MB or smaller");
});

test("uploadErrorHandler maps file filter rejections to 400", () => {
  const err = new Error("Only JPEG, PNG, WebP or GIF images are allowed");
  err.status = 400;
  const res = makeRes();

  uploadErrorHandler(err, { path: "/api/upload" }, res, () => {
    assert.fail("should not call next");
  });

  assert.equal(res.statusCode, 400);
  assert.equal(res.payload.message, "Only JPEG, PNG, WebP or GIF images are allowed");
});

test("uploadErrorHandler passes non-upload errors to next", () => {
  const err = new Error("database down");
  const res = makeRes();
  let passed = null;

  uploadErrorHandler(err, { path: "/api/posts" }, res, (e) => {
    passed = e;
  });

  assert.equal(passed, err);
  assert.equal(res.statusCode, null);
});

test("uploadErrorHandler returns generic 500 for unexpected upload errors", () => {
  const err = new Error("stream exploded");
  const res = makeRes();

  uploadErrorHandler(err, { path: "/api/upload" }, res, () => {
    assert.fail("should not call next");
  });

  assert.equal(res.statusCode, 500);
  assert.equal(res.payload.message, "Image upload failed. Please try again.");
});
