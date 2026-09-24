// /**
//  * Frontend tracking helper for post profile visits.
//  * Prevents repeat clicks on the same post from the same device/browser from repeatedly calling the API.
//  * Returns true if this is a first-time unique visit from this client, false if already visited.
//  */
// export function trackProfileVisit(postId: string): boolean {
//   if (typeof window === "undefined" || !postId) return false;

//   try {
//     const STORAGE_KEY = "photobid_visited_profiles";
//     const visitedRaw = localStorage.getItem(STORAGE_KEY);
//     const visited: string[] = visitedRaw ? JSON.parse(visitedRaw) : [];

//     if (visited.includes(postId)) {
//       return false;
//     }

//     visited.push(postId);
//     if (visited.length > 500) {
//       visited.shift();
//     }
//     localStorage.setItem(STORAGE_KEY, JSON.stringify(visited));
//   } catch {
//     // If localStorage is unavailable, proceed to network call
//   }

//   let visitorId = "";
//   try {
//     const VISITOR_KEY = "photobid_visitor_id";
//     visitorId = localStorage.getItem(VISITOR_KEY) || "";
//     if (!visitorId) {
//       visitorId =
//         typeof crypto !== "undefined" && typeof crypto.randomUUID === "function"
//           ? crypto.randomUUID()
//           : `${Date.now()}-${Math.random().toString(36).substring(2, 9)}`;
//       localStorage.setItem(VISITOR_KEY, visitorId);
//     }
//   } catch {
//     // Ignore localStorage errors
//   }

//   void fetch(`/api/posts/${postId}/profile-click`, {
//     method: "POST",
//     headers: visitorId ? { "x-visitor-id": visitorId } : undefined,
//     keepalive: true,
//   });

//   return true;
// }

/**
 * Frontend profile-visit tracking.
 *
 * Features:
 * - No localStorage.
 * - 5-second cooldown per post.
 * - Prevents simultaneous duplicate requests.
 * - Backend handles unique-visitor deduplication.
 */

const REQUEST_COOLDOWN = 5000; // 5 seconds

const recentRequests = new Map<string, number>();
const activeRequests = new Set<string>();

/**
 * Tracks a profile visit.
 *
 * Returns true when a request is started.
 * Returns false when blocked by cooldown or an active request.
 */
export function trackProfileVisit(postId: string): boolean {
  if (typeof window === "undefined" || !postId) {
    return false;
  }

  const now = Date.now();
  const lastRequestTime = recentRequests.get(postId) ?? 0;

  // Prevent repeated requests for the same post within 5 seconds.
  if (now - lastRequestTime < REQUEST_COOLDOWN) {
    return false;
  }

  // Prevent simultaneous requests for the same post.
  if (activeRequests.has(postId)) {
    return false;
  }

  // Record the request timestamp before sending the request.
  recentRequests.set(postId, now);
  activeRequests.add(postId);

  void fetch(
    `/api/posts/${encodeURIComponent(postId)}/profile-click`,
    {
      method: "POST",
      credentials: "include",
      keepalive: true,
    }
  )
    .then(async (response) => {
      let data: unknown = null;

      try {
        data = await response.json();
      } catch {
        // Ignore invalid or empty JSON responses.
      }

      if (!response.ok) {
        throw new Error(
          `Profile visit request failed with status ${response.status}`
        );
      }

      console.debug("Profile visit tracked successfully:", {
        postId,
        response: data,
      });
    })
    .catch((error: unknown) => {
      console.error("Profile visit tracking failed:", {
        postId,
        error: error instanceof Error ? error.message : error,
      });
    })
    .finally(() => {
      activeRequests.delete(postId);
    });

  return true;
}