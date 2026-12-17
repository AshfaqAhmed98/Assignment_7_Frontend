export function getUserDashboardPath(user: unknown): string {
  if (typeof user === "object" && user !== null && "role" in user) {
    if (user.role === "user") {
      return "/dashboard/user";
    }
    if (user.role === "operator") {
      return "/dashboard/operator";
    }
    if (user.role === "admin") {
      return "/dashboard/admin";
    }
  }

  return "/batches";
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
