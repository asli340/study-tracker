import { useEffect, useState, useCallback } from "react";
import { Link, useParams } from "react-router-dom";
import { fetchCourse, updateCourse } from "../api/courses.js";
import { fetchTasks, createTask, updateTask, deleteTask } from "../api/tasks.js";
import ErrorBanner from "../components/ErrorBanner.jsx";
import TaskForm from "../components/TaskForm.jsx";
import TaskList from "../components/TaskList.jsx";

export default function CoursePage() {
  const { id } = useParams();
  const [course, setCourse] = useState(null);
  const [editName, setEditName] = useState("");
  const [editCode, setEditCode] = useState("");
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const loadCourseAndTasks = useCallback(async () => {
    setLoading(true);
    try {
      const [courseRes, tasksRes] = await Promise.all([
        fetchCourse(id),
        fetchTasks({ course: id, page: 1, limit: 50 }),
      ]);
      setCourse(courseRes);
      setEditName(courseRes.name);
      setEditCode(courseRes.code);
      setTasks(tasksRes.items);
      setError(null);
    } catch (err) {
      setError(err);
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    loadCourseAndTasks();
  }, [loadCourseAndTasks]);

  async function handleUpdateCourse(event) {
    event.preventDefault();
    try {
      const updated = await updateCourse(id, { name: editName, code: editCode });
      setCourse(updated);
      setEditName(updated.name);
      setEditCode(updated.code);
      setError(null);
    } catch (err) {
      setError(err);
    }
  }

  async function handleCreateTask(payload) {
    try {
      const created = await createTask({ ...payload, course: id });
      setTasks((prev) => [created, ...prev]);
      setError(null);
    } catch (err) {
      setError(err);
      throw err;
    }
  }

  async function handleStatusChange(taskId, newStatus) {
    try {
      const updated = await updateTask(taskId, { status: newStatus });
      setTasks((prev) => prev.map((t) => (t.id === taskId ? updated : t)));
      setError(null);
    } catch (err) {
      setError(err);
    }
  }

  async function handleDeleteTask(taskId) {
    try {
      await deleteTask(taskId);
      setTasks((prev) => prev.filter((t) => t.id !== taskId));
      setError(null);
    } catch (err) {
      setError(err);
    }
  }

  return (
    <div>
      <p>
        <Link to="/">← Back to All Tasks</Link>
      </p>

      <ErrorBanner error={error} onDismiss={() => setError(null)} />

      {loading ? (
        <p>Loading course...</p>
      ) : !course ? (
        <p>Course could not be loaded.</p>
      ) : (
        <>
          <section className="card">
            <h2>
              {course.code} — {course.name}
            </h2>
            <form onSubmit={handleUpdateCourse}>
              <div className="form-row">
                <label htmlFor="edit-course-name">Course Name</label>
                <input
                  id="edit-course-name"
                  type="text"
                  value={editName}
                  onChange={(e) => setEditName(e.target.value)}
                  required
                />
              </div>
              <div className="form-row">
                <label htmlFor="edit-course-code">Course Code</label>
                <input
                  id="edit-course-code"
                  type="text"
                  value={editCode}
                  onChange={(e) => setEditCode(e.target.value)}
                  required
                />
              </div>
              <button type="submit">Save Course Details</button>
            </form>
          </section>

          <TaskForm courses={[course]} defaultCourseId={course.id} onCreateTask={handleCreateTask} />

          <section className="card">
            <h3>Tasks for {course.code} ({tasks.length})</h3>
            <TaskList
              tasks={tasks}
              showCourseLink={false}
              onStatusChange={handleStatusChange}
              onDeleteTask={handleDeleteTask}
            />
          </section>
        </>
      )}
    </div>
  );
}
