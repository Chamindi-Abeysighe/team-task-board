import { useEffect, useRef, useState } from "react";
import { useAuth } from "../context/AuthContext";
import { useComments } from "../hooks/useComments";
import { addComment } from "../services/commentService";
import { isOverdue } from "../utils/dates";
import TaskComments from "./TaskComments";


export default function TaskDetails({ task, onClose, onEdit }) {
  const { user } = useAuth();
  const { comments, loading, error } = useComments(task.id);

  const [text, setText] = useState("");
  const [sendError, setSendError] = useState("");
  const [sending, setSending] = useState(false);
  const listRef = useRef(null);

  // Keep the newest comment in view
  useEffect(() => {
    if (listRef.current) listRef.current.scrollTop = listRef.current.scrollHeight;
  }, [comments.length]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    const trimmed = text.trim();

    if (!trimmed) {
      setSendError("Comment cannot be empty.");
      return;
    }
    if (trimmed.length > 1000) {
      setSendError("Comment must be at most 1000 characters.");
      return;
    }

    setSendError("");
    setSending(true);
    try {
      await addComment(task.id, user, trimmed);
      setText("");
    } catch {
      setSendError("Could not send your comment. Please try again.");
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="drawer-backdrop" onClick={onClose}>
      <aside className="drawer" aria-label="Task details" onClick={(e) => e.stopPropagation()}>
        <header className="drawer-head">
          <h2>{task.title}</h2>
          <button className="secondary" onClick={onClose} aria-label="Close details">✕</button>
        </header>

        <div className="drawer-meta">
          <span className="badge">{task.status}</span>
          <span className={`badge priority-${task.priority.toLowerCase()}`}>{task.priority}</span>
          {task.dueDate && (
            <span className={isOverdue(task) ? "due-overdue" : "muted"}>
              Due {task.dueDate}{isOverdue(task) && " (overdue)"}
            </span>
          )}
        </div>

        {task.description && <p className="task-desc">{task.description}</p>}
        <button className="secondary" onClick={() => onEdit(task)}>Edit task</button>

        <TaskComments taskId={task.id} />

        <h3>Comments</h3>

        <div className="comment-list" ref={listRef}>
          {loading && <p className="muted">Loading comments…</p>}

          {error && (
            <p className="error" role="alert">
              Could not load comments. Check your connection and try reopening this task.
            </p>
          )}

          {!loading && !error && comments.length === 0 && (
            <p className="empty">No comments yet. Start the discussion below.</p>
          )}

          {comments.map((c) => (
            <div key={c.id} className={`comment ${c.authorId === user.uid ? "mine" : ""}`}>
              <div className="comment-meta">
                <strong>{c.authorName}</strong>
                <span className="muted">
                  {c.createdAt ? c.createdAt.toDate().toLocaleString() : "Sending…"}
                </span>
              </div>
              <p>{c.text}</p>
            </div>
          ))}
        </div>

        <form className="comment-form" onSubmit={handleSubmit} noValidate>
          {sendError && <p className="error" role="alert">{sendError}</p>}
          <textarea
            aria-label="Write a comment"
            rows={2}
            placeholder="Write a comment…"
            value={text}
            onChange={(e) => setText(e.target.value)}
          />
          <button type="submit" disabled={sending}>{sending ? "Sending…" : "Post comment"}</button>
        </form>
      </aside>
    </div>
  );
}