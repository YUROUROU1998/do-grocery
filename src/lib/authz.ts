export type WorkspaceRole = "owner" | "editor" | "viewer";

export function canWrite(role: WorkspaceRole) {
  return role === "owner" || role === "editor";
}

export function canManageMembers(role: WorkspaceRole) {
  return role === "owner";
}
