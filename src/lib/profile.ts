export type RoleKey = "founder" | "finance" | "sales" | "success";

export const ROLE_KEYS: RoleKey[] = ["founder", "finance", "sales", "success"];

export const PROFILE_STORAGE_KEY = "orbitly.profile";

export interface Profile {
  name: string;
  email: string;
  role: RoleKey;
  company: string;
}

/** The demo account every visitor starts with. */
export const DEFAULT_PROFILE: Profile = {
  name: "Alex Morgan",
  email: "alex.morgan@orbitly.example",
  role: "finance",
  company: "Orbitly",
};

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function validateProfile(p: Profile): ("name" | "email" | "company")[] {
  const errors: ("name" | "email" | "company")[] = [];
  if (p.name.trim() === "") errors.push("name");
  if (!EMAIL_RE.test(p.email.trim())) errors.push("email");
  if (p.company.trim() === "") errors.push("company");
  return errors;
}

export function parseProfile(raw: string | null): Profile | null {
  if (!raw) return null;
  try {
    const p = JSON.parse(raw) as Partial<Profile>;
    if (typeof p.name !== "string" || typeof p.email !== "string" || typeof p.company !== "string" || !ROLE_KEYS.includes(p.role as RoleKey)) return null;
    const profile = { name: p.name, email: p.email, company: p.company, role: p.role as RoleKey };
    return validateProfile(profile).length === 0 ? profile : null;
  } catch {
    return null;
  }
}

export function initials(name: string): string {
  return name
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .map((w) => w[0]!.toUpperCase())
    .slice(0, 2)
    .join("") || "?";
}
