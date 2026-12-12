import { useState } from "react";
import { useAuth } from "../context/AuthContext";
import { PRIORITIES, STATUSES } from "../utils/constants";
import { todayString } from "../utils/dates";

// task = null means "create a new task"; otherwise we are editing it
export default function TaskForm({ task, onSave, onCancel }) {
  const { user } = useAuth();

  const [title, setTitle] = useState(task?.title ?? "");
  const [description, setDescription] = useState(task?.description ?? "");
  const [status, setStatus] = useState(task?.status ?? "To Do");
  const [priority, setPriority] = useState(task?.priority ?? "Medium");
  const [dueDate, setDueDate] = useState(task?.dueDate ?? "");
  const [assigneeId, setAssigneeId] = useState(task?.assigneeId ?? null);

  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState("");
  const [saving, setSaving] = useState(false);

  const validate = () => {
    const e = {};
    if (!title.trim()) e.title = "Title is required.";
    else if (title.trim().length > 150) e.title = "Title must be at most 150 characters.";

    if (description.length > 2000) e.description = "Description must be at most 2000 characters.";

    if (!PRIORITIES.includes(priority)) e.priority = "Priority must be Low, Medium or High.";

    // Same rule as the API: a past date is only rejected if the user changed it
    if (dueDate && dueDate < todayString() && dueDate !== task?.dueDate) {
      e.dueDate = "Due date cannot be in the past.";
    }
    return e;
  };

  const handleSubmit = async (ev) => {
    ev.preventDefault();
    const found = validate();
    setErrors(found);
    if (Object.keys(found).length > 0) return;

    setFormError("");
    setSaving(true);
    try {
      await onSave({
        title: title.trim(),
        description: description.trim() || null,
        status,
        priority,
        dueDate: dueDate || null,
        assigneeId,
      });
    } catch (err) {
      // Show the API's field messages if it sent any
      const detailMessages = Object.values(err.details || {}).flat();
      setFormError(detailMessages.length ? detailMessages.join(" ") : err.message);
      setSaving(false);
    }
  };

  return (
    <div className="modal-backdrop" role="presentation">
      <form className="modal" role="dialog" aria-modal="true" aria-labelledby="task-form-title"
            onSubmit={handleSubmit} noValidate>
        <h2 id="task-form-title">{task ? "Edit task" : "New task"}</h2>

        {formError && <p className="error" role="alert">{formError}</p>}

        <label htmlFor="t-title">Title *</label>
        <input id="t-title" value={title} onChange={(e) => setTitle(e.target.value)} autoFocus />
        {errors.title && <span className="field-error">{errors.title}</span>}

        <label htmlFor="t-desc">Description</label>
        <textarea id="t-desc" rows={3} value={description} onChange={(e) => setDescription(e.target.value)} />
        {errors.description && <span className="field-error">{errors.description}</span>}

        <div className="form-row">
          <div>
            <label htmlFor="t-status">Status</label>
            <select id="t-status" value={status} onChange={(e) => setStatus(e.target.value)}>
              {STATUSES.map((s) => <option key={s}>{s}</option>)}
            </select>
          </div>
          <div>
            <label htmlFor="t-priority">Priority</label>
            <select id="t-priority" value={priority} onChange={(e) => setPriority(e.target.value)}>
              {PRIORITIES.map((p) => <option key={p}>{p}</option>)}
            </select>
            {errors.priority && <span className="field-error">{errors.priority}</span>}
          </div>
        </div>

        <label htmlFor="t-due">Due date</label>
        <input id="t-due" type="date" value={dueDate} onChange={(e) => setDueDate(e.target.value)} />
        {errors.dueDate && <span className="field-error">{errors.dueDate}</span>}

        <label className="checkbox">
          <input
            type="checkbox"
            checked={assigneeId === user.uid}
            onChange={(e) => setAssigneeId(e.target.checked ? user.uid : null)}
          />
          Assign to me
        </label>

        <div className="modal-actions">
          <button type="button" className="secondary" onClick={onCancel} disabled={saving}>Cancel</button>
          <button type="submit" disabled={saving}>{saving ? "Saving…" : "Save task"}</button>
        </div>
      </form>
    </div>
  );
}