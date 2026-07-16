import { useState, useEffect } from "react";

function App() {
  const [taskInput, setTaskInput] = useState("");
  const [tasks, setTasks] = useState([]);
  const [editingId, setEditingId] = useState(null);
  const [filter, setFilter] = useState("all");
  const [selectedTasks, setSelectedTasks] = useState([]);
  const [error, setError] = useState("");

  const isEditing = editingId !== null;

  useEffect(() => {
    const storedTasks = localStorage.getItem("tasks");
    if (storedTasks) {
      setTasks(JSON.parse(storedTasks));
    }
  }, []);

  useEffect(() => {
    localStorage.setItem("tasks", JSON.stringify(tasks));
  }, [tasks]);

  const handleSubmit = (e) => {
    e.preventDefault();

    const trimmed = taskInput.trim();

    if (trimmed.length > 50) {
      setError("Task can only be of 50 length");
      return;
    }

    if (!trimmed) {
      setError("Task cannot be empty!");
      return;
    }

    setError("");

    if (isEditing) {
      const updated = tasks.map((task) =>
        task.id === editingId ? { ...task, title: trimmed } : task
      );
      setTasks(updated);
      cancelEdit();
    } else {
      const newTask = {
        id: Date.now(),
        title: trimmed,
        completed: false,
      };
      setTasks([...tasks, newTask]);
      setTaskInput("");
    }
  };

  const handleEdit = (task) => {
    setTaskInput(task.title);
    setEditingId(task.id);
  };

  const cancelEdit = () => {
    setEditingId(null);
    setTaskInput("");
  };

  const handleDelete = (id) => {
    setTasks(tasks.filter((t) => t.id !== id));
    setSelectedTasks(selectedTasks.filter((sid) => sid !== id));

    if (editingId === id) cancelEdit();
  };

  const toggleTaskStatus = (id) => {
    setTasks(
      tasks.map((task) =>
        task.id === id
          ? { ...task, completed: !task.completed }
          : task
      )
    );
  };

  const toggleSelect = (id) => {
    if (selectedTasks.includes(id)) {
      setSelectedTasks(selectedTasks.filter((sid) => sid !== id));
    } else {
      setSelectedTasks([...selectedTasks, id]);
    }
  };

  const deleteSelected = () => {
    if (selectedTasks.length === 0) return;

    const updated = tasks.filter((t) => !selectedTasks.includes(t.id));
    setTasks(updated);
    setSelectedTasks([]);
  };

  const filteredTasks = tasks.filter((task) => {
    if (filter === "active") return !task.completed;
    if (filter === "completed") return task.completed;
    return true;
  });

  return (
    <div
      style={{
        maxWidth: "500px",
        margin: "40px auto",
        padding: "50px",
        borderRadius: "10px",
        boxShadow: "0px 4px 12px rgba(0,0,0,0.1)",
        background: "#fff",
        fontFamily: "Arial",
      }}
    >
      <h2 style={{ textAlign: "center" }}>Task Tracker</h2>

      {error && (
        <div
          style={{
            background: "#ffebee",
            color: "#d32f2f",
            padding: "8px",
            borderRadius: "5px",
            marginBottom: "10px",
            textAlign: "center",
          }}
        >
          {error}
        </div>
      )}

      <form
        onSubmit={handleSubmit}
        style={{ display: "flex", gap: "10px", marginBottom: "10px" }}
      >
        <input
          value={taskInput}
          onChange={(e) => setTaskInput(e.target.value)}
          placeholder="Enter task..."
          style={{
            flex: 1,
            padding: "10px",
            borderRadius: "6px",
            border: "1px solid #ccc",
          }}
        />

        <button
          type="submit"
          style={{
            background: isEditing ? "#ff9800" : "#4CAF50",
            color: "white",
            border: "none",
            padding: "10px",
            borderRadius: "6px",
          }}
        >
          {isEditing ? "Update" : "Add"}
        </button>

        {isEditing && (
          <button
            type="button"
            onClick={cancelEdit}
            style={{
              background: "#9e9e9e",
              color: "white",
              border: "none",
              padding: "10px",
              borderRadius: "6px",
            }}
          >
            Cancel
          </button>
        )}
      </form>

      {selectedTasks.length > 0 && (
        <div style={{ textAlign: "center", marginBottom: "10px" }}>
          <button
            onClick={deleteSelected}
            style={{
              background: "#f44336",
              color: "white",
              padding: "8px",
              border: "none",
              borderRadius: "6px",
            }}
          >
            Delete Selected ({selectedTasks.length})
          </button>
        </div>
      )}

      <div
        style={{
          display: "flex",
          justifyContent: "center",
          gap: "10px",
          marginBottom: "15px",
        }}
      >
        {["all", "active", "completed"].map((f) => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            style={{
              background: filter === f ? "#2196F3" : "#ddd",
              color: filter === f ? "white" : "black",
              border: "none",
              padding: "5px 10px",
              borderRadius: "5px",
            }}
          >
            {f.toUpperCase()}
          </button>
        ))}
      </div>

      {filteredTasks.length === 0 ? (
        <p style={{ textAlign: "center", color: "gray" }}>
          No tasks available
        </p>
      ) : (
        filteredTasks.map((task) => (
          <div
            key={task.id}
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              padding: "10px",
              background: "#f9f9f9",
              marginBottom: "8px",
              borderRadius: "8px",
            }}
          >
            <input
              type="checkbox"
              checked={selectedTasks.includes(task.id)}
              onChange={() => toggleSelect(task.id)}
            />
            <span
              style={{
                flex: 1,
                marginLeft: "10px",
                textDecoration: task.completed
                  ? "line-through"
                  : "none",
                color: task.completed ? "gray" : "black",
              }}
            >
              {task.title}
            </span>

            <div style={{ display: "flex", gap: "5px" }}>
              <button
                onClick={() => toggleTaskStatus(task.id)}
                style={{
                  background: task.completed
                    ? "#ff9800"
                    : "#4CAF50",
                  color: "white",
                  border: "none",
                  padding: "5px",
                  borderRadius: "5px",
                }}
              >
                {task.completed ? "Undo" : "Done"}
              </button>

              <button
                onClick={() => handleEdit(task)}
                style={{
                  background: "#FFC107",
                  border: "none",
                  padding: "5px",
                  borderRadius: "5px",
                }}
              >
                Edit
              </button>

              <button
                onClick={() => handleDelete(task.id)}
                style={{
                  background: "#f44336",
                  color: "white",
                  border: "none",
                  padding: "5px",
                  borderRadius: "5px",
                }}
              >
                Delete
              </button>
            </div>
          </div>
        ))
      )}
    </div>
  );
}

export default App;