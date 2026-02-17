import { JwtPayloadCustom } from "./auth.types";

const decodeBase64Url = (value: string): string | null => {
  try {
    const normalized = value.replace(/-/g, "+").replace(/_/g, "/");
    const padded = normalized + "=".repeat((4 - (normalized.length % 4)) % 4);
    return atob(padded);
  } catch {
    return null;
  }
};

const parseJsonRecord = (value: string): Record<string, unknown> | null => {
  try {
    const parsed: unknown = JSON.parse(value);
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
      return null;
    }
    return parsed as Record<string, unknown>;
  } catch {
    return null;
  }
};

export const decodeJwtPayload = (token: string): JwtPayloadCustom | null => {
  if (!token || typeof token !== "string") return null;
  const parts = token.split(".");
  if (parts.length < 2) return null;

  const decoded = decodeBase64Url(parts[1]);
  if (!decoded) return null;

  const payload = parseJsonRecord(decoded);
  if (!payload) return null;
  return payload as JwtPayloadCustom;
};

const normalizePermission = (value: string): string => value.trim().toLowerCase();

export const extractRole = (payload: JwtPayloadCustom | null): string | null => {
  if (!payload) return null;
  const roleClaim =
    payload.role ??
    payload["http://schemas.microsoft.com/ws/2008/06/identity/claims/role"];
  if (typeof roleClaim !== "string") return null;
  const role = roleClaim.trim();
  return role ? role : null;
};

export const extractPermissions = (payload: JwtPayloadCustom | null): string[] => {
  if (!payload) return [];
  const permClaim = payload.perm;
  if (typeof permClaim === "string") {
    const value = normalizePermission(permClaim);
    return value ? [value] : [];
  }
  if (Array.isArray(permClaim)) {
    return permClaim
      .filter((item): item is string => typeof item === "string")
      .map(normalizePermission)
      .filter(Boolean);
  }
  return [];
};

export const extractUserId = (
  payload: JwtPayloadCustom | null,
  fallbackUserId?: string | null
): string | null => {
  const candidates: Array<string | undefined | null> = [
    payload?.userId,
    typeof payload?.sub === "string" ? payload.sub : null,
    fallbackUserId,
  ];
  for (const candidate of candidates) {
    if (typeof candidate !== "string") continue;
    const value = candidate.trim();
    if (value) return value;
  }
  return null;
};

export const extractIsOwner = (payload: JwtPayloadCustom | null): boolean => {
  if (!payload) return false;
  const ownerClaim = payload.isOwner;
  if (typeof ownerClaim === "boolean") return ownerClaim;
  if (typeof ownerClaim === "string") return ownerClaim.trim().toLowerCase() === "true";
  return false;
};
