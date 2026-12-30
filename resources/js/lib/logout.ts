import { router } from "@inertiajs/react";
import { queryClient } from "@/lib/query.client";
import { logout } from "@/routes";

/**
 * Cleanly terminate background polling and perform resilient logout.
 * Falls back to full-page navigation to /login if Inertia/CSRF throws an error.
 */
export function performLogout(): void {
  try {
    queryClient.cancelQueries();
    queryClient.clear();
  } catch {
    // Ignore query cleanup failures
  }

  try {
    router.flushAll();
  } catch {
    // Ignore router flush failures
  }

  router.post(
    logout.url(),
    {},
    {
      onError: () => {
        window.location.href = "/logout";
      },
    }
  );
}
