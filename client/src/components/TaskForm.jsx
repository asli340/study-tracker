import { useState } from "react";

export default function TaskForm({ courses, defaultCourseId = "", onCreateTask }) {
  const [title, setTitle] = useState("");
  const [course, setCourse] = useState(defaultCourseId);
  const [status, setStatus] = useState("todo");
  const [dueDate, setDueDate] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const selectedCourse = defaultCourseId || course || (courses[0]?.id ?? "");

  async function handleSubmit(event) {
    event.preventDefault();
    setSubmitting(true);
    try {
      await onCreateTask({
        title,
        course: selectedCourse,
        status,
        dueDate: dueDate ? dueDate : null,
      });
      setTitle("");
      setDueDate("");
      setStatus("todo");
    } catch {
      // Error is handled and displayed by parent component
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form className="card" onSubmit={handleSubmit}>
      <h2>New Task</h2>
      <div className="form-row">
        <label htmlFor="task-title">Title</label>
        <input
          id="task-title"
          type="text"
          placeholder="e.g. Complete lab exercises"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          required
        />
      </div>
      {!defaultCourseId && (
        <div className="form-row">
          <label htmlFor="task-course">Course</label>
          <select
            id="task-course"
            value={selectedCourse}
            onChange={(e) => setCourse(e.target.value)}
            required
          >
            {courses.length === 0 && <option value="">No courses available</option>}
            {courses.map((c) => (
              <option key={c.id} value={c.id}>
                {c.code} - {c.name}
              </option>
            ))}
          </select>
        </div>
      )}
      <div className="form-row">
        <label htmlFor="task-status">Status</label>
        <select id="task-status" value={status} onChange={(e) => setStatus(e.target.value)}>
          <option value="todo">todo</option>
          <option value="doing">doing</option>
          <option value="done">done</option>
        </select>
      </div>
      <div className="form-row">
        <label htmlFor="task-due">Due Date (optional)</label>
        <input
          id="task-due"
          type="date"
          value={dueDate}
          onChange={(e) => setDueDate(e.target.value)}
        />
      </div>
      <button type="submit" disabled={submitting || (!defaultCourseId && courses.length === 0)}>
        {submitting ? "Adding..." : "Add Task"}
      </button>
    </form>
  );
}
