import { useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useAsync } from "../hooks/useAsync";
import { createProject, listProjects } from "../services/projectService";

export default function ProjectsPage() {
  const { user, logout } = useAuth();
  const { data: projects, loading, error, reload } = useAsync(listProjects, []);

  const [name, setName] = useState("");
  const [formError, setFormError] = useState("");
  const [creating, setCreating] = useState(false);

  const handleCreate = async (e) => {
    e.preventDefault();

    const trimmed = name.trim();
    if (!trimmed) {
      setFormError("Project name is required.");
      return;
    }

    setFormError("");
    setCreating(true);
    try {
      await createProject(trimmed);
      setName("");
      reload();
    } catch (err) {
      setFormError(err.message);
    } finally {
      setCreating(false);
    }
  };

  return (
    <main className="page">
      <header className="topbar">
        <div>
          <h1>Projects</h1>
          <p className="muted">Signed in as {user.displayName || user.email}</p>
        </div>
        <button onClick={logout}>Log out</button>
      </header>

      <form className="inline-form" onSubmit={handleCreate} noValidate>
        <input
          aria-label="New project name"
          placeholder="New project name"
          value={name}
          onChange={(e) => setName(e.target.value)}
        />
        <button type="submit" disabled={creating}>
          {creating ? "Adding…" : "Add project"}
        </button>
      </form>
      {formError && <p className="error" role="alert">{formError}</p>}

      {loading && <p className="muted">Loading projects…</p>}

      {error && (
        <div className="error" role="alert">
          <p>{error.message}</p>
          <button onClick={reload}>Try again</button>
        </div>
      )}

      {!loading && !error && projects.length === 0 && (
        <p className="empty">No projects yet. Create your first one above.</p>
      )}

      {!loading && !error && projects.length > 0 && (
        <ul className="project-list">
          {projects.map((p) => (
            <li key={p.id}>
              <Link to={`/projects/${p.id}`}>{p.name}</Link>
            </li>
          ))}
        </ul>
      )}
    </main>
  );
}