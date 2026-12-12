// Today as YYYY-MM-DD in the user's local time zone
// (toISOString() would use UTC and give the wrong day early in the morning)
export function todayString() {
  const d = new Date();
  const month = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${d.getFullYear()}-${month}-${day}`;
}

export function isOverdue(task) {
  return Boolean(task.dueDate) && task.status !== "Done" && task.dueDate < todayString();
}