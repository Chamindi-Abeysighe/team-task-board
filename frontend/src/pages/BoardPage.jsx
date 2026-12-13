import { useState } from "react";
import { Link, useParams } from "react-router-dom";
import TaskCard from "../components/TaskCard";
import TaskForm from "../components/TaskForm";
import { useAsync } from "../hooks/useAsync";
import { useDebounce } from "../hooks/useDebounce";
import { listProjects } from "../services/projectService";
import { createTask, deleteTask, listTasks, toPayload, updateTask } from "../services/taskService";
import { PRIORITIES, STATUSES } from "../utils/constants";
import TaskDetails from "../components/TaskDetails";

export default function BoardPage() {
  const { projectId } = useParams();

  const [priority, setPriority] = useState("");
  const [search, setSearch] = useState("");
  const debouncedSearch = useDebounce(search, 300);

  const [editing, setEditing] = useState(null); // null = closed, "new" = create, or a task
  const [busyId, setBusyId] = useState(null);
  const [actionError, setActionError] = useState("");
  const [selected, setSelected] = useState(null);
  

  const { data: projects } = useAsync(listProjects, []);
  const projectName = projects?.find((p) => String(p.id) === projectId)?.name;

  const { data, loading, error, reload } = useAsync(
    () => listTasks(projectId, { priority, search: debouncedSearch }),
    [projectId, priority, debouncedSearch]
  );

  const tasks = data?.items ?? [];
  const filtersActive = Boolean(priority) || Boolean(debouncedSearch.trim());

  const handleSave = async (payload) => {
    if (editing === "new") await createTask(projectId, payload);
    else await updateTask(editing.id, payload);
    setEditing(null);
    reload();
  };

  const handleMove = async (task, status) => {
    setActionError("");
    setBusyId(task.id);
    try {
      await updateTask(task.id, { ...toPayload(task), status });
      reload();
    } catch (err) {
      setActionError(err.message);
    } finally {
      setBusyId(null);
    }
  };

  const handleDelete = async (task) => {
    if (!window.confirm(`Delete "${task.title}"?`)) return;
    setActionError("");
    setBusyId(task.id);
    try {
      await deleteTask(task.id);
      if (selected?.id === task.id) setSelected(null);
      reload();
    } catch (err) {
      setActionError(err.message);
    } finally {
      setBusyId(null);
    }
  };
  

  const clearFilters = () => {
    setPriority("");
    setSearch("");
  };

  return (
    <main className="page">
      <header className="topbar">
        <div>
          <Link to="/" className="back-link">← Projects</Link>
          <h1>{projectName ?? "Project board"}</h1>
        </div>
        <button onClick={() => setEditing("new")}>New task</button>
      </header>

      <div className="filters">
        <input
          aria-label="Search tasks by title"
          placeholder="Search by title…"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <select aria-label="Filter by priority" value={priority} onChange={(e) => setPriority(e.target.value)}>
          <option value="">All priorities</option>
          {PRIORITIES.map((p) => <option key={p}>{p}</option>)}
        </select>
        {filtersActive && (
          <button className="secondary" onClick={clearFilters}>Clear</button>
        )}
      </div>

      {actionError && <p className="error" role="alert">{actionError}</p>}

      {loading && !data && <p className="muted">Loading tasks…</p>}

      {error && (
        <div className="error" role="alert">
          <p>{error.message}</p>
          <button onClick={reload}>Try again</button>
        </div>
      )}

      {!error && data && tasks.length === 0 && (
        <p className="empty">
          {filtersActive
            ? "No tasks match your filters."
            : "No tasks yet. Click “New task” to add the first one."}
        </p>
      )}

      {!error && data && tasks.length > 0 && (
        <div className="board">
          {STATUSES.map((status) => {
            const column = tasks.filter((t) => t.status === status);
            return (
              <section key={status} className="column" aria-label={status}>
                <h2>{status} <span className="count">{column.length}</span></h2>
                {column.length === 0 && <p className="muted">Nothing here</p>}
                {column.map((task) => (
                  <TaskCard
                    key={task.id}
                    task={task}
                    busy={busyId === task.id}
                    onEdit={setEditing}
                    onDelete={handleDelete}
                    onMove={handleMove}
                    onOpen={setSelected}
                  />
                ))}
              </section>
            );
          })}
        </div>
      )}

      {editing && (
        <TaskForm
          task={editing === "new" ? null : editing}
          onSave={handleSave}
          onCancel={() => setEditing(null)}
        />
      )}
      {selected && !editing && (
        <TaskDetails
          task={tasks.find((t) => t.id === selected.id) ?? selected}
          onClose={() => setSelected(null)}
          onEdit={setEditing}
        />
      )}
      
    </main>
  );
}