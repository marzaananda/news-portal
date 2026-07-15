export const ROLES = {
  ADMIN: "ADMIN",
  EDITOR: "EDITOR",
  USER: "USER",
};

export const ROLE_ROUTES = {
  [ROLES.ADMIN]: "/admin/dashboard",
  [ROLES.EDITOR]: "/editor/dashboard",
  [ROLES.USER]: "/",
};
export const ROLE_LABELS = {
  [ROLES.ADMIN]: "Administrator",
  [ROLES.EDITOR]: "Editor",
  [ROLES.USER]: "User",
};

export const ROLE_COLORS = {
  [ROLES.ADMIN]: "bg-red-100 text-red-700 border-red-200",
  [ROLES.EDITOR]: "bg-blue-100 text-blue-700 border-blue-200",
  [ROLES.USER]: "bg-green-100 text-green-700 border-green-200",
};
