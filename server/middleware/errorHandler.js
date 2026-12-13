import mongoose from "mongoose";
import HttpError from "./HttpError.js";

export default function errorHandler(err, _req, res, next) {
  if (res.headersSent) {
    return next(err);
  }

  let status = 500;
  let message = "Internal server error";
  let details = null;

  if (err instanceof HttpError) {
    status = err.status;
    message = err.message;
    details = err.details;
  } else if (err instanceof mongoose.Error.ValidationError) {
    status = 400;
    message = "Validation failed";
    details = Object.values(err.errors).map((e) => ({
      field: e.path,
      message: e.message,
    }));
  } else if (err instanceof mongoose.Error.CastError) {
    status = 400;
    message = "Invalid id";
  } else if (err && err.code === 11000) {
    status = 409;
    message = "Duplicate value";
    const keys = Object.keys(err.keyPattern || err.keyValue || {});
    if (keys.length > 0) {
      details = keys.map((field) => ({
        field,
        message: `${field} must be unique`,
      }));
    }
  } else if (err instanceof SyntaxError && err.status === 400 && "body" in err) {
    status = 400;
    message = "Invalid JSON";
  } else {
    console.error("Unhandled server error:", err);
  }

  const payload = {
    error: {
      status,
      message,
      ...(details ? { details } : {}),
    },
  };

  return res.status(status).json(payload);
}
