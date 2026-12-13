import { addDoc, collection, onSnapshot, orderBy, query, serverTimestamp } from "firebase/firestore";
import { db } from "../firebase";

// One comments subcollection per task: tasks/{taskId}/comments
const commentsRef = (taskId) => collection(db, "tasks", String(taskId), "comments");

// Calls onData every time the comments change. Returns a function that stops listening.
export function subscribeToComments(taskId, onData, onError) {
  const q = query(commentsRef(taskId), orderBy("createdAt", "asc"));
  return onSnapshot(
    q,
    (snapshot) => onData(snapshot.docs.map((d) => ({ id: d.id, ...d.data() }))),
    onError
  );
}

export function addComment(taskId, user, text) {
  return addDoc(commentsRef(taskId), {
    text,
    authorId: user.uid,
    authorName: user.displayName || user.email,
    createdAt: serverTimestamp(), // set by the server, so it can't be faked
  });
}