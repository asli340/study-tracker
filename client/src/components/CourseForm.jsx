import { useState } from "react";

export default function CourseForm({ onCreateCourse }) {
  const [name, setName] = useState("");
  const [code, setCode] = useState("");
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();
    setSubmitting(true);
    try {
      await onCreateCourse({ name, code });
      setName("");
      setCode("");
    } catch {
      // Error is handled and displayed by parent component
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form className="card" onSubmit={handleSubmit}>
      <h2>New Course</h2>
      <div className="form-row">
        <label htmlFor="course-name">Course Name</label>
        <input
          id="course-name"
          type="text"
          placeholder="e.g. Web Programming"
          value={name}
          onChange={(e) => setName(e.target.value)}
          required
        />
      </div>
      <div className="form-row">
        <label htmlFor="course-code">Course Code</label>
        <input
          id="course-code"
          type="text"
          placeholder="e.g. WEB101"
          value={code}
          onChange={(e) => setCode(e.target.value)}
          required
        />
      </div>
      <button type="submit" disabled={submitting}>
        {submitting ? "Adding..." : "Add Course"}
      </button>
    </form>
  );
}
