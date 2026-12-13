import mongoose from "mongoose";
import Course from "./models/Course.js";
import Task from "./models/Task.js";

const mongodbUri = process.env.MONGODB_URI;
if (!mongodbUri) {
  console.error("Missing required environment variable: MONGODB_URI");
  process.exit(1);
}

const sampleCourses = [
  { name: "Web Programming", code: "WEB101" },
  { name: "Database Systems", code: "DB204" },
  { name: "Operating Systems", code: "OS301" },
];

async function seed() {
  await mongoose.connect(mongodbUri);

  const courseMap = new Map();
  for (const item of sampleCourses) {
    const course = await Course.findOneAndUpdate(
      { code: item.code },
      { $setOnInsert: item },
      { new: true, upsert: true, runValidators: true }
    );
    courseMap.set(item.code, course);
  }

  const sampleTasks = [
    {
      title: "Build Express 5 REST API routers",
      course: courseMap.get("WEB101")._id,
      status: "done",
      dueDate: new Date("2026-12-10T23:59:00Z"),
    },
    {
      title: "Configure nginx reverse proxy and SPA fallback",
      course: courseMap.get("WEB101")._id,
      status: "doing",
      dueDate: new Date("2026-12-15T23:59:00Z"),
    },
    {
      title: "Design Mongoose schemas and unique indexes",
      course: courseMap.get("DB204")._id,
      status: "done",
      dueDate: new Date("2026-12-08T23:59:00Z"),
    },
    {
      title: "Practice pagination with skip, limit and countDocuments",
      course: courseMap.get("DB204")._id,
      status: "todo",
      dueDate: new Date("2026-12-16T23:59:00Z"),
    },
    {
      title: "Review Linux container process isolation and non-root users",
      course: courseMap.get("OS301")._id,
      status: "todo",
      dueDate: new Date("2026-12-17T23:59:00Z"),
    },
  ];

  for (const item of sampleTasks) {
    await Task.findOneAndUpdate(
      { title: item.title, course: item.course },
      { $setOnInsert: item },
      { new: true, upsert: true, runValidators: true }
    );
  }

  console.log("Seed completed successfully (idempotent).");
  await mongoose.disconnect();
}

seed().catch((err) => {
  console.error("Seed failed:", err);
  process.exit(1);
});
