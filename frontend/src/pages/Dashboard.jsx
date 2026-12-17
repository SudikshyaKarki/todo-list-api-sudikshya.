
import { useState, useEffect, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import "../App.css";

function Dashboard() {
  const navigate = useNavigate();

  const [tasks, setTasks] = useState([]);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [dueDate, setDueDate] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [editingId, setEditingId] = useState(null);

  const token = localStorage.getItem("token");

  let user = {};
  try {
    user = JSON.parse(localStorage.getItem("user") || "{}");
  } catch {
    user = {};
  }

  const fetchTasks = useCallback(async () => {
    try {
      setError("");

      const response = await fetch("http://localhost:5000/api/tasks", {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to load your tasks.");
      }

      setTasks(data.tasks || []);
    } catch (err) {
      setError(err.message || "Something went wrong while loading tasks.");
    } finally {
      setLoading(false);
    }
  }, [token]);

  useEffect(() => {
    if (!token) {
      navigate("/");
      return;
    }

    fetchTasks();
  }, [token, navigate, fetchTasks]);

  const resetForm = () => {
    setTitle("");
    setDescription("");
    setDueDate("");
    setEditingId(null);
  };

  const handleAddTask = async (e) => {
    e.preventDefault();
    setError("");
    setNotice("");

    if (!title.trim()) {
      setError("Please enter a task title.");
      return;
    }

    setSaving(true);

    try {
      const response = await fetch("http://localhost:5000/api/tasks", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          title: title.trim(),
          description: description.trim(),
          dueDate: dueDate || null,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to add the task.");
      }

      setTasks((prev) => [data.task, ...prev]);
      resetForm();
      setNotice("Task added successfully.");
    } catch (err) {
      setError(err.message || "Something went wrong while adding the task.");
    } finally {
      setSaving(false);
    }
  };

  const handleToggleTask = async (task) => {
    setError("");
    setNotice("");

    try {
      const response = await fetch(
        `http://localhost:5000/api/tasks/${task._id}`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            isCompleted: !task.isCompleted,
          }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to update task status.");
      }

      setTasks((prev) =>
        prev.map((item) => item._id === task._id ? data.task : item)
      );

      setNotice("Task status updated.");
    } catch (err) {
      setError(err.message || "Unable to update task status.");
    }
  };

  const handleEditTask = (task) => {
    setEditingId(task._id);
    setTitle(task.title);
    setDescription(task.description || "");
    setDueDate(
      task.dueDate ? new Date(task.dueDate).toISOString().slice(0, 10) : ""
    );
    setError("");
    setNotice("");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleUpdateTask = async (e) => {
    e.preventDefault();
    setError("");
    setNotice("");

    if (!title.trim()) {
      setError("Task title cannot be empty.");
      return;
    }

    setSaving(true);

    try {
      const response = await fetch(
        `http://localhost:5000/api/tasks/${editingId}`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            title: title.trim(),
            description: description.trim(),
            dueDate: dueDate || null,
          }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to update the task.");
      }

      setTasks((prev) =>
        prev.map((task) => task._id === editingId ? data.task : task)
      );

      resetForm();
      setNotice("Task updated successfully.");
    } catch (err) {
      setError(err.message || "Something went wrong while updating the task.");
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteTask = async (id) => {
    if (!window.confirm("Are you sure you want to delete this task?")) {
      return;
    }

    setError("");
    setNotice("");

    try {
      const response = await fetch(
        `http://localhost:5000/api/tasks/${id}`,
        {
          method: "DELETE",
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to delete the task.");
      }

      setTasks((prev) => prev.filter((task) => task._id !== id));
      setNotice("Task deleted successfully.");
    } catch (err) {
      setError(err.message || "Something went wrong while deleting the task.");
    }
  };

  const handleCancelEdit = () => {
    resetForm();
    setError("");
    setNotice("");
  };

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    navigate("/");
  };

  const formatDueDate = (date) => {
    if (!date) return "No due date set";

    const parsedDate = new Date(date);

    if (Number.isNaN(parsedDate.getTime())) {
      return "Invalid date";
    }

    return parsedDate.toLocaleDateString(undefined, {
      year: "numeric",
      month: "short",
      day: "numeric",
    });
  };

  return (
    <div className="dashboard-container">
      <header className="dashboard-header">
        <div>
          <h1>My Tasks</h1>
          <p>
            Welcome back, {user.name || "User"}! Manage your daily tasks.
          </p>
        </div>

        <button className="logout-btn" onClick={handleLogout}>
          Logout
        </button>
      </header>

      {(error || notice) && (
        <div
          className={`notification ${error ? "notification-error" : "notification-success"}`}
          role={error ? "alert" : "status"}
        >
          <span>{error || notice}</span>
          <button
            type="button"
            className="notification-close"
            onClick={() => {
              setError("");
              setNotice("");
            }}
            aria-label="Dismiss notification"
          >
            ×
          </button>
        </div>
      )}

      <section className="task-form-card">
        <h2>{editingId ? "Edit Task" : "Add a New Task"}</h2>

        <form onSubmit={editingId ? handleUpdateTask : handleAddTask}>
          <div className="form-group">
            <label htmlFor="task-title">Task Title</label>
            <input
              id="task-title"
              type="text"
              placeholder="What do you need to do?"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="task-description">Description</label>
            <textarea
              id="task-description"
              placeholder="Add some details (optional)"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows="3"
            />
          </div>

          <div className="form-group">
            <label htmlFor="task-due-date">Due Date</label>
            <input
              id="task-due-date"
              type="date"
              value={dueDate}
              onChange={(e) => setDueDate(e.target.value)}
            />
          </div>

          <div className="form-buttons">
            <button type="submit" className="primary-btn" disabled={saving}>
              {saving
                ? "Saving..."
                : editingId
                  ? "Save Changes"
                  : "+ Add Task"}
            </button>

            {editingId && (
              <button
                type="button"
                className="cancel-btn"
                onClick={handleCancelEdit}
                disabled={saving}
              >
                Cancel
              </button>
            )}
          </div>
        </form>
      </section>

      <section className="tasks-section">
        <h2>Your Tasks ({tasks.length})</h2>

        {loading ? (
          <div className="skeleton-container" aria-label="Loading tasks">
            {[1, 2, 3].map((item) => (
              <div className="skeleton-card" key={item}>
                <div className="skeleton skeleton-title"></div>
                <div className="skeleton skeleton-description"></div>
                <div className="skeleton skeleton-description short"></div>
              </div>
            ))}
          </div>
        ) : tasks.length === 0 ? (
          <div className="empty-state">
            <h3>No tasks yet</h3>
            <p>Add your first task using the form above!</p>
          </div>
        ) : (
          <div className="task-list">
            {tasks.map((task) => (
              <article className="task-card" key={task._id}>
                <div className="task-card-heading">
                  <label className="task-checkbox-label">
                    <input
                      type="checkbox"
                      checked={Boolean(task.isCompleted)}
                      onChange={() => handleToggleTask(task)}
                      aria-label={`Mark ${task.title} as ${task.isCompleted ? "pending" : "completed"}`}
                    />
                  </label>

                  <h3 className={task.isCompleted ? "completed-task" : ""}>
                    {task.title}
                  </h3>
                </div>

                {task.description && (
                  <p className="task-description">{task.description}</p>
                )}

                <p className="task-due-date">
                  <strong>Due date:</strong> {formatDueDate(task.dueDate)}
                </p>

                <span
                  className={`task-status ${task.isCompleted ? "status-completed" : "status-pending"}`}
                >
                  {task.isCompleted ? "Completed" : "Pending"}
                </span>

                <div className="task-actions">
                  <button
                    type="button"
                    className="edit-btn"
                    onClick={() => handleEditTask(task)}
                  >
                    Edit
                  </button>

                  <button
                    type="button"
                    className="delete-btn"
                    onClick={() => handleDeleteTask(task._id)}
                  >
                    Delete
                  </button>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}

export default Dashboard;
