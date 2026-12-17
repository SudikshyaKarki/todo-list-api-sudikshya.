
import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import "../App.css";

function Dashboard() {
  const navigate = useNavigate();

  const [tasks, setTasks] = useState([]);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [editingId, setEditingId] = useState(null);

  const token = localStorage.getItem("token");
  const user = JSON.parse(localStorage.getItem("user") || "{}");

  useEffect(() => {
    if (!token) {
      navigate("/");
      return;
    }
    fetchTasks();
  }, []);

  // Fetch tasks
  const fetchTasks = async () => {
    try {
      const response = await fetch("http://localhost:5000/api/tasks", {
        headers: { Authorization: `Bearer ${token}` },
      });

      const data = await response.json();
      if (!response.ok) throw new Error(data.message);

      setTasks(data.tasks);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  // Add task
  const handleAddTask = async (e) => {
    e.preventDefault();
    setError("");

    if (!title.trim()) {
      setError("Please enter a task title.");
      return;
    }

    try {
      const response = await fetch("http://localhost:5000/api/tasks", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ title, description }),
      });

      const data = await response.json();
      if (!response.ok) throw new Error(data.message);

      setTasks((prev) => [data.task, ...prev]);
      setTitle("");
      setDescription("");
    } catch (err) {
      setError(err.message);
    }
  };

  // Toggle completion
  const handleToggleTask = async (task) => {
    setError("");

    try {
      const response = await fetch(
        `http://localhost:5000/api/tasks/${task._id}`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({ isCompleted: !task.isCompleted }),
        }
      );

      const data = await response.json();
      if (!response.ok) throw new Error(data.message);

      setTasks((prev) =>
        prev.map((item) => item._id === task._id ? data.task : item)
      );
    } catch (err) {
      setError(err.message);
    }
  };

  // Start editing
  const handleEditTask = (task) => {
    setEditingId(task._id);
    setTitle(task.title);
    setDescription(task.description || "");
    setError("");
  };

  // Update task
  const handleUpdateTask = async (e) => {
    e.preventDefault();
    setError("");

    if (!title.trim()) {
      setError("Task title cannot be empty.");
      return;
    }

    try {
      const response = await fetch(
        `http://localhost:5000/api/tasks/${editingId}`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({ title, description }),
        }
      );

      const data = await response.json();
      if (!response.ok) throw new Error(data.message);

      setTasks((prev) =>
        prev.map((task) =>
          task._id === editingId ? data.task : task
        )
      );

      setEditingId(null);
      setTitle("");
      setDescription("");
    } catch (err) {
      setError(err.message);
    }
  };

  // Delete task
  const handleDeleteTask = async (id) => {
    if (!window.confirm("Are you sure you want to delete this task?")) {
      return;
    }

    setError("");

    try {
      const response = await fetch(
        `http://localhost:5000/api/tasks/${id}`,
        {
          method: "DELETE",
          headers: { Authorization: `Bearer ${token}` },
        }
      );

      const data = await response.json();
      if (!response.ok) throw new Error(data.message);

      setTasks((prev) => prev.filter((task) => task._id !== id));
    } catch (err) {
      setError(err.message);
    }
  };

  // Cancel editing
  const handleCancelEdit = () => {
    setEditingId(null);
    setTitle("");
    setDescription("");
    setError("");
  };

  // Logout
  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    navigate("/");
  };

  return (
    <div className="dashboard-container">
      <div className="dashboard-header">
        <div>
          <h1>My Tasks</h1>
          <p>Welcome back, {user.name || "User"}! Manage your daily tasks.</p>
        </div>
        <button className="logout-btn" onClick={handleLogout}>
          Logout
        </button>
      </div>

      <div className="task-form-card">
        <h2>{editingId ? "Edit Task" : "Add a New Task"}</h2>

        <form onSubmit={editingId ? handleUpdateTask : handleAddTask}>
          <div className="form-group">
            <label>Task Title</label>
            <input
              type="text"
              placeholder="What do you need to do?"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              required
            />
          </div>

          <div className="form-group">
            <label>Description</label>
            <textarea
              placeholder="Add some details (optional)"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            />
          </div>

          {error && <p className="error-message">{error}</p>}

          <button type="submit" className="primary-btn">
            {editingId ? "Save Changes" : "+ Add Task"}
          </button>

          {editingId && (
            <button type="button" onClick={handleCancelEdit}>
              Cancel
            </button>
          )}
        </form>
      </div>

      <div className="tasks-section">
        <h2>Your Tasks ({tasks.length})</h2>

        {loading ? (
          <p>Loading tasks...</p>
        ) : tasks.length === 0 ? (
          <p>No tasks yet. Add your first task above!</p>
        ) : (
          tasks.map((task) => (
            <div key={task._id} className="task-card">
              <div>
                <input
                  type="checkbox"
                  checked={task.isCompleted}
                  onChange={() => handleToggleTask(task)}
                />

                <h3 className={task.isCompleted ? "completed-task" : ""}>
                  {task.title}
                </h3>
              </div>

              <p>{task.description}</p>
              <span>{task.isCompleted ? "Completed" : "Pending"}</span>

              <div className="task-actions">
                <button onClick={() => handleEditTask(task)}>
                  Edit
                </button>

                <button onClick={() => handleDeleteTask(task._id)}>
                  Delete
                </button>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}

export default Dashboard;
