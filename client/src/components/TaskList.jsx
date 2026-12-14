import { Link } from "react-router-dom";

export default function TaskList({ tasks, onStatusChange, onDeleteTask, showCourseLink = true }) {
  if (tasks.length === 0) {
    return <p>No tasks found.</p>;
  }

  return (
    <div>
      {tasks.map((task) => {
        const courseObj = task.course && typeof task.course === "object" ? task.course : null;
        const formattedDue = task.dueDate
          ? new Date(task.dueDate).toLocaleDateString()
          : null;

        return (
          <div className="task-item" key={task.id}>
            <div>
              <div>
                <strong>{task.title}</strong>
              </div>
              <div className="task-meta">
                {showCourseLink && courseObj && (
                  <>
                    <Link to={`/courses/${courseObj.id}`}>
                      {courseObj.code} ({courseObj.name})
                    </Link>
                    {" • "}
                  </>
                )}
                <span>Status: {task.status}</span>
                {formattedDue && <span> • Due: {formattedDue}</span>}
              </div>
            </div>
            <div className="task-actions">
              <select
                aria-label={`Status for ${task.title}`}
                value={task.status}
                onChange={(e) => onStatusChange(task.id, e.target.value)}
              >
                <option value="todo">todo</option>
                <option value="doing">doing</option>
                <option value="done">done</option>
              </select>
              <button
                type="button"
                className="danger"
                onClick={() => onDeleteTask(task.id)}
              >
                Delete
              </button>
            </div>
          </div>
        );
      })}
    </div>
  );
}
