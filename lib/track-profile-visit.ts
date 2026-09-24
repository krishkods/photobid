/**
 * Frontend tracking helper for post profile visits.
 * Prevents repeat clicks on the same post from the same device/browser from repeatedly calling the API.
 * Returns true if this is a first-time unique visit from this client, false if already visited.
 */
export function trackProfileVisit(postId: string): boolean {
  if (typeof window === "undefined" || !postId) return false;

  try {
    const STORAGE_KEY = "photobid_visited_profiles";
    const visitedRaw = localStorage.getItem(STORAGE_KEY);
    const visited: string[] = visitedRaw ? JSON.parse(visitedRaw) : [];

    if (visited.includes(postId)) {
      return false;
    }

    visited.push(postId);
    if (visited.length > 500) {
      visited.shift();
    }
    localStorage.setItem(STORAGE_KEY, JSON.stringify(visited));
  } catch {
    // If localStorage is unavailable, proceed to network call
  }

  let visitorId = "";
  try {
    const VISITOR_KEY = "photobid_visitor_id";
    visitorId = localStorage.getItem(VISITOR_KEY) || "";
    if (!visitorId) {
      visitorId =
        typeof crypto !== "undefined" && typeof crypto.randomUUID === "function"
          ? crypto.randomUUID()
          : `${Date.now()}-${Math.random().toString(36).substring(2, 9)}`;
      localStorage.setItem(VISITOR_KEY, visitorId);
    }
  } catch {
    // Ignore localStorage errors
  }

  void fetch(`/api/posts/${postId}/profile-click`, {
    method: "POST",
    headers: visitorId ? { "x-visitor-id": visitorId } : undefined,
    keepalive: true,
  });

  return true;
}
