const dashboardPaths = {
  user: "/dashboard/user",
  operator: "/dashboard/operator",
  admin: "/dashboard/admin",
} as const;

export function getUserDashboardPath(user: unknown): string {
  if (typeof user === "object" && user !== null && "role" in user) {
    if (user.role === "operator" || user.role === "admin") {
      return dashboardPaths[user.role];
    }
  }

  return dashboardPaths.user;
}

export function getSafeReturnTo(value: string | undefined): string | undefined {
  if (!value || !value.startsWith("/") || value.startsWith("//") || value.includes("\\")) {
    return undefined;
  }

  try {
    const url = new URL(value, "http://localhost");
    if (url.origin !== "http://localhost" || url.pathname === "/login" || url.pathname === "/auth/callback") {
      return undefined;
    }

    return `${url.pathname}${url.search}${url.hash}`;
  } catch {
    return undefined;
  }
}
