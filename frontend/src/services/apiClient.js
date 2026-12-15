import { auth } from "../firebase";

const BASE_URL = import.meta.env.VITE_API_BASE_URL;

export class ApiError extends Error {
  constructor(status, message, details = null) {
    super(message);
    this.status = status;
    this.details = details; // field-level errors from the API, if any
  }
}

export async function apiRequest(path, { method = "GET", body } = {}) {
  const user = auth.currentUser;
  if (!user) throw new ApiError(401, "You are not signed in.");

  // getIdToken() returns the cached token and refreshes it automatically when it has expired
  const token = await user.getIdToken();

  let response;
  try {
    response = await fetch(`${BASE_URL}${path}`, {
      method,
      headers: {
        Authorization: `Bearer ${token}`,
        ...(body ? { "Content-Type": "application/json" } : {}),
      },
      body: body ? JSON.stringify(body) : undefined,
    });
  } catch {
    throw new ApiError(0, "Cannot reach the server. Check your connection and try again.");
  }

  if (response.status === 204) return null; // success with no body (DELETE)

  const data = await response.json().catch(() => null);

  if (!response.ok) {
    throw new ApiError(
      response.status,
      data?.message || "Something went wrong. Please try again.",
      data?.details || null
    );
  }

  if (data === null) {
    throw new ApiError(
      response.status,
      "The server returned an unexpected response. Check the API address."
    );
  }

  return data;
}