import { useEffect, useState } from "react";
import { subscribeToComments } from "../services/commentService";

export function useComments(taskId) {
  const [state, setState] = useState({ comments: [], loading: true, error: null });

  useEffect(() => {
    setState({ comments: [], loading: true, error: null });

    const unsubscribe = subscribeToComments(
      taskId,
      (comments) => setState({ comments, loading: false, error: null }),
      (error) => setState({ comments: [], loading: false, error })
    );

    // Stop listening when the panel closes or the task changes
    return unsubscribe;
  }, [taskId]);

  return state;
}