// Base URL of the Express backend API (no secrets stored here)
export const API_BASE_URL = (
  import.meta.env.VITE_API_URL || "http://localhost:5000"
).replace(/\/+$/, "");
const TOKEN_KEY = "circleup_token";

export function getAuthToken() {
  return localStorage.getItem(TOKEN_KEY) || "";
}

export function setAuthToken(token) {
  if (token) {
    localStorage.setItem(TOKEN_KEY, token);
  } else {
    localStorage.removeItem(TOKEN_KEY);
  }
}

// Convert relative backend image paths like "/uploads/img.png" to full URLs
export function resolveAssetUrl(url) {
  if (!url) return "";
  if (url.startsWith("http://") || url.startsWith("https://") || url.startsWith("data:")) {
    return url;
  }
  return `${API_BASE_URL}${url.startsWith("/") ? "" : "/"}${url}`;
}

// Helper to send JSON requests to the Express backend using fetch()
export async function apiRequest(path, options = {}) {
  const token = getAuthToken();
  const headers = {
    "Content-Type": "application/json",
    ...(options.headers || {}),
  };

  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const response = await fetch(`${API_BASE_URL}${path}`, {
    ...options,
    headers,
  });

  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    const err = new Error(data.error || "Something went wrong. Please try again.");
    err.status = response.status;
    throw err;
  }

  return data;
}

// Read an image File in the browser and upload it to POST /api/uploads
export function uploadImageFile(file) {
  return new Promise((resolve, reject) => {
    if (!file) {
      reject(new Error("Please select an image file."));
      return;
    }

    if (file.size > 2 * 1024 * 1024) {
      reject(new Error("Image must be smaller than 2 MB."));
      return;
    }

    const reader = new FileReader();
    reader.onload = async () => {
      try {
        const data = await apiRequest("/api/uploads", {
          method: "POST",
          body: JSON.stringify({ dataUrl: reader.result }),
        });
        resolve(data.url);
      } catch (err) {
        reject(err);
      }
    };
    reader.onerror = () => reject(new Error("Could not read image file."));
    reader.readAsDataURL(file);
  });
}
