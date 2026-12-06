
const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL || "http://localhost:8080";

export async function apiRequest(endpoint, options = {}) {
  const user = (await import("../firebase")).auth.currentUser;

  if (!user) {
    throw new Error("Please log in to continue.");
  }

  const idToken = await user.getIdToken();

  const headers = {
    ...options.headers,
    Authorization: `Bearer ${idToken}`,
  };

  const response = await fetch(
    `${API_BASE_URL}${endpoint}`,
    {
      ...options,
      headers,
    }
  );

  if (!response.ok) {
    let message = "Something went wrong.";

    try {
      const errorData = await response.json();
      message = errorData.message || message;
    } catch {
      message = response.statusText || message;
    }

    throw new Error(message);
  }

  if (response.status === 204) {
    return null;
  }

  return response;
}
