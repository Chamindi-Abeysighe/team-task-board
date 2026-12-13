import { useState } from "react";
import { auth } from "../firebase";
import { useComments } from "../hooks/useComments";
import { addComment } from "../services/commentService";

export default function TaskComments({ taskId }) {
  const { comments, loading, error } = useComments(taskId);
  const [text, setText] = useState("");
  const [sending, setSending] = useState(false);
  const [sendError, setSendError] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    const trimmed = text.trim();
    const user = auth.currentUser;
    if (!trimmed || !user) return;

    setSending(true);
    setSendError("");
    try {
      await addComment(taskId, user, trimmed);
      setText("");
    } catch (err) {
      console.error(err);
      setSendError("Could not send your comment. Please try again.");
    } finally {
      setSending(false);
    }
  };

  // createdAt is null for a moment until the server confirms the time
  const formatTime = (createdAt) =>
    createdAt ? createdAt.toDate().toLocaleString() : "sending…";

  return (
    <section className="comments" aria-label="Comments">
      <h3>Comments</h3>

      {loading && <p className="muted">Loading comments…</p>}

      {error && (
        <p className="error" role="alert">
          Could not load comments. Please close this panel and try again.
        </p>
      )}

      {!loading && !error && comments.length === 0 && (
        <p className="muted">No comments yet. Be the first to write one.</p>
      )}

      <ul className="comment-list">
        {comments.map((c) => (
          <li key={c.id} className="comment">
            <strong>{c.authorName}</strong>{" "}
            <small className="muted">{formatTime(c.createdAt)}</small>
            <p>{c.text}</p>
          </li>
        ))}
      </ul>

      {sendError && <p className="error" role="alert">{sendError}</p>}

      <form onSubmit={handleSubmit} className="comment-form">
        <textarea
          aria-label="Write a comment"
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="Write a comment…"
          maxLength={1000}
          rows={3}
        />
        <button type="submit" disabled={sending || !text.trim()}>
          {sending ? "Sending…" : "Add comment"}
        </button>
      </form>
    </section>
  );
}