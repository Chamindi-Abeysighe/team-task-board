import { useAuth } from "../context/AuthContext";

export default function ProjectsPage() {
  const { user, logout } = useAuth();

  return (
    <main className="page">
      <header className="topbar">
        <h1>Projects</h1>
        <button onClick={logout}>Log out</button>
      </header>
      <p>Signed in as {user.displayName || user.email}.</p>
    </main>
  );
}