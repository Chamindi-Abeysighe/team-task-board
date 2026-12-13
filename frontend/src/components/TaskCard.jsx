import { STATUSES } from "../utils/constants";
import { isOverdue } from "../utils/dates";

export default function TaskCard({ task, busy, onEdit, onDelete, onMove, onOpen }) {
  const overdue = isOverdue(task);

  return (
    <article className={`task-card ${overdue ? "overdue" : ""}`}>
      <div className="task-card-head">
        <h3><button type="button" className="card-title" onClick={() => onOpen(task)}>{task.title}</button></h3>
        <span className={`badge priority-${task.priority.toLowerCase()}`}>{task.priority}</span>
      </div>

      {task.description && <p className="task-desc">{task.description}</p>}

      {task.dueDate && (
        <p className={`due ${overdue ? "due-overdue" : ""}`}>
          Due {task.dueDate}
          {overdue && " (overdue)"}
        </p>
      )}

      <div className="task-actions">
        <select
          aria-label={`Move ${task.title}`}
          value={task.status}
          disabled={busy}
          onChange={(e) => onMove(task, e.target.value)}
        >
          {STATUSES.map((s) => (
            <option key={s} value={s}>{s}</option>
          ))}
        </select>
        <button className="secondary" disabled={busy} onClick={() => onEdit(task)}>Edit</button>
        <button className="danger" disabled={busy} onClick={() => onDelete(task)}>Delete</button>
      </div>
    </article>
  );
}