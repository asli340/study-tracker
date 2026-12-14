import { useEffect, useState, useCallback } from "react";
import { Link } from "react-router-dom";
import { fetchCourses, createCourse, deleteCourse } from "../api/courses.js";
import { fetchTasks, createTask, updateTask, deleteTask } from "../api/tasks.js";
import ErrorBanner from "../components/ErrorBanner.jsx";
import CourseForm from "../components/CourseForm.jsx";
import TaskForm from "../components/TaskForm.jsx";
import TaskList from "../components/TaskList.jsx";

export default function TasksPage() {
  const [courses, setCourses] = useState([]);
  const [tasksData, setTasksData] = useState({ items: [], page: 1, limit: 10, total: 0 });
  const [statusFilter, setStatusFilter] = useState("");
  const [courseFilter, setCourseFilter] = useState("");
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const [coursesRes, tasksRes] = await Promise.all([
        fetchCourses(),
        fetchTasks({
          status: statusFilter || undefined,
          course: courseFilter || undefined,
          page,
          limit: 10,
        }),
      ]);
      setCourses(coursesRes);
      setTasksData(tasksRes);
      setError(null);
    } catch (err) {
      setError(err);
    } finally {
      setLoading(false);
    }
  }, [statusFilter, courseFilter, page]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  async function handleCreateCourse(payload) {
    try {
      const created = await createCourse(payload);
      setCourses((prev) => [...prev, created].sort((a, b) => a.code.localeCompare(b.code)));
      setError(null);
    } catch (err) {
      setError(err);
      throw err;
    }
  }

  async function handleDeleteCourse(courseId) {
    try {
      await deleteCourse(courseId);
      setCourses((prev) => prev.filter((c) => c.id !== courseId));
      if (courseFilter === courseId) {
        setCourseFilter("");
        setPage(1);
      }
      setError(null);
    } catch (err) {
      setError(err);
    }
  }

  async function handleCreateTask(payload) {
    try {
      await createTask(payload);
      setPage(1);
      await loadData();
    } catch (err) {
      setError(err);
      throw err;
    }
  }

  async function handleStatusChange(taskId, newStatus) {
    try {
      const updated = await updateTask(taskId, { status: newStatus });
      setTasksData((prev) => ({
        ...prev,
        items: prev.items.map((item) => (item.id === taskId ? updated : item)),
      }));
      setError(null);
    } catch (err) {
      setError(err);
    }
  }

  async function handleDeleteTask(taskId) {
    try {
      await deleteTask(taskId);
      await loadData();
    } catch (err) {
      setError(err);
    }
  }

  const totalPages = Math.max(1, Math.ceil(tasksData.total / tasksData.limit));

  return (
    <div>
      <ErrorBanner error={error} onDismiss={() => setError(null)} />

      <div className="grid-two">
        <CourseForm onCreateCourse={handleCreateCourse} />
        <TaskForm courses={courses} onCreateTask={handleCreateTask} />
      </div>

      <section className="card">
        <h2>Courses</h2>
        {courses.length === 0 ? (
          <p>No courses yet. Add your first course above.</p>
        ) : (
          <div className="courses-list">
            {courses.map((course) => (
              <span className="course-chip" key={course.id}>
                <Link to={`/courses/${course.id}`}>
                  {course.code} — {course.name}
                </Link>
                <button
                  type="button"
                  className="chip-delete"
                  title={`Delete ${course.code}`}
                  onClick={() => handleDeleteCourse(course.id)}
                >
                  ×
                </button>
              </span>
            ))}
          </div>
        )}
      </section>

      <section className="card">
        <h2>Tasks ({tasksData.total})</h2>

        <div className="filters-bar">
          <div className="form-row">
            <label htmlFor="filter-status">Filter by Status</label>
            <select
              id="filter-status"
              value={statusFilter}
              onChange={(e) => {
                setStatusFilter(e.target.value);
                setPage(1);
              }}
            >
              <option value="">All statuses</option>
              <option value="todo">todo</option>
              <option value="doing">doing</option>
              <option value="done">done</option>
            </select>
          </div>

          <div className="form-row">
            <label htmlFor="filter-course">Filter by Course</label>
            <select
              id="filter-course"
              value={courseFilter}
              onChange={(e) => {
                setCourseFilter(e.target.value);
                setPage(1);
              }}
            >
              <option value="">All courses</option>
              {courses.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.code} - {c.name}
                </option>
              ))}
            </select>
          </div>
        </div>

        {loading ? (
          <p>Loading tasks...</p>
        ) : (
          <TaskList
            tasks={tasksData.items}
            onStatusChange={handleStatusChange}
            onDeleteTask={handleDeleteTask}
          />
        )}

        <div className="pagination">
          <button
            type="button"
            className="secondary"
            disabled={page <= 1}
            onClick={() => setPage((p) => Math.max(1, p - 1))}
          >
            Previous
          </button>
          <span>
            Page {tasksData.page} of {totalPages}
          </span>
          <button
            type="button"
            className="secondary"
            disabled={page >= totalPages}
            onClick={() => setPage((p) => p + 1)}
          >
            Next
          </button>
        </div>
      </section>
    </div>
  );
}
