import { Router } from "express";
import mongoose from "mongoose";
import Task from "../models/Task.js";
import Course from "../models/Course.js";
import HttpError from "../middleware/HttpError.js";

const router = Router();
const VALID_STATUSES = ["todo", "doing", "done"];

function parsePositiveInt(raw, name) {
  const num = Number(raw);
  if (!Number.isInteger(num) || num < 1) {
    throw new HttpError(400, `Invalid ${name} parameter`);
  }
  return num;
}

router.get("/", async (req, res) => {
  const filter = {};

  if (req.query.status !== undefined && req.query.status !== "") {
    if (!VALID_STATUSES.includes(req.query.status)) {
      throw new HttpError(400, "Invalid status filter");
    }
    filter.status = req.query.status;
  }

  if (req.query.course !== undefined && req.query.course !== "") {
    if (!mongoose.isValidObjectId(req.query.course)) {
      throw new HttpError(400, "Invalid course id");
    }
    filter.course = req.query.course;
  }

  const page = req.query.page !== undefined ? parsePositiveInt(req.query.page, "page") : 1;
  const limit = req.query.limit !== undefined ? parsePositiveInt(req.query.limit, "limit") : 10;

  if (limit > 50) {
    throw new HttpError(400, "Limit cannot exceed 50");
  }

  const skip = (page - 1) * limit;

  const [items, total] = await Promise.all([
    Task.find(filter)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .populate("course", "name code"),
    Task.countDocuments(filter),
  ]);

  res.json({ items, page, limit, total });
});

router.get("/:id", async (req, res) => {
  const task = await Task.findById(req.params.id).populate("course", "name code");
  if (!task) {
    throw new HttpError(404, "Task not found");
  }
  res.json(task);
});

router.post("/", async (req, res) => {
  const { title, course: courseId, status, dueDate } = req.body ?? {};

  if (!courseId || typeof courseId !== "string" || !mongoose.isValidObjectId(courseId)) {
    throw new HttpError(400, "Valid course id is required");
  }

  const existingCourse = await Course.findById(courseId);
  if (!existingCourse) {
    throw new HttpError(404, "Course not found");
  }

  const created = await Task.create({
    title,
    course: existingCourse._id,
    ...(status !== undefined ? { status } : {}),
    ...(dueDate !== undefined ? { dueDate } : {}),
  });

  await created.populate("course", "name code");
  res.status(201).json(created);
});

router.patch("/:id", async (req, res) => {
  const updates = {};
  if (req.body && Object.hasOwn(req.body, "title")) {
    updates.title = req.body.title;
  }
  if (req.body && Object.hasOwn(req.body, "status")) {
    updates.status = req.body.status;
  }
  if (req.body && Object.hasOwn(req.body, "dueDate")) {
    updates.dueDate = req.body.dueDate;
  }

  const task = await Task.findByIdAndUpdate(req.params.id, updates, {
    new: true,
    runValidators: true,
  }).populate("course", "name code");

  if (!task) {
    throw new HttpError(404, "Task not found");
  }

  res.json(task);
});

router.delete("/:id", async (req, res) => {
  const task = await Task.findByIdAndDelete(req.params.id);
  if (!task) {
    throw new HttpError(404, "Task not found");
  }
  res.status(204).end();
});

export default router;
