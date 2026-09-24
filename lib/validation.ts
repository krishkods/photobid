const MAX_IMAGE_BYTES = 10 * 1024 * 1024;
export const MINIMUM_BID_CENTS = 101;
export const MAXIMUM_BID_CENTS = 10_000_000;

export const ACCEPTED_IMAGE_TYPES = new Set(["image/jpeg", "image/png", "image/webp"]);
export const CONTENT_RATINGS = new Set(["general", "nsfw"]);

export const CATEGORIES = [
  "Creators",
  "Aesthetics",
  "Entertainment",
  "Sports",
  "Gaming",
  "Lifestyle",
  "Trends",
  "Brands",
] as const;

export type PostCategory = (typeof CATEGORIES)[number];
export const CATEGORY_SET = new Set<string>(CATEGORIES);

export function normalizeCategory(value: unknown): PostCategory {
  if (typeof value === "string") {
    const trimmed = value.trim();
    if (CATEGORY_SET.has(trimmed)) {
      return trimmed as PostCategory;
    }
  }
  return "Creators";
}

export function normalizeEmail(value: unknown) {
  if (typeof value !== "string") return null;
  const email = value.trim().toLowerCase();
  return email.length <= 254 && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ? email : null;
}

export function isValidPassword(value: unknown): value is string {
  return typeof value === "string" && value.length >= 8 && value.length <= 128;
}

export function normalizeHandle(value: unknown) {
  if (typeof value !== "string") return null;
  const handle = value.trim().replace(/^@+/, "");
  return /^[a-zA-Z0-9._-]{1,60}$/.test(handle) ? handle : null;
}

export function normalizeCaption(value: unknown) {
  if (typeof value !== "string") return null;
  const caption = value.trim();
  return caption.length <= 500 ? caption : null;
}

export function normalizeProfileName(value: unknown) {
  if (typeof value !== "string") return null;
  const name = value.trim().replace(/\s+/g, " ");
  return name.length >= 1 && name.length <= 80 ? name : null;
}

export function normalizeOptionalDescription(value: unknown) {
  if (typeof value !== "string") return null;
  const description = value.trim();
  return description.length <= 500 ? description : null;
}

export function normalizeSocialUrl(value: unknown) {
  if (typeof value !== "string") return null;
  const url = value.trim();
  if (!url) return "";
  try {
    const parsed = new URL(url);
    return parsed.protocol === "https:" || parsed.protocol === "http:" ? parsed.toString() : null;
  } catch {
    return null;
  }
}

export function bidToCents(value: unknown) {
  if ((typeof value !== "number" && typeof value !== "string") || (typeof value === "string" && !/^\d+(?:\.\d{1,2})?$/.test(value.trim()))) return null;
  const numericValue = typeof value === "number" ? value : Number(value.trim());
  if (!Number.isFinite(numericValue) || numericValue < 0) return null;
  const cents = Math.round(numericValue * 100);
  return Math.abs(numericValue * 100 - cents) < Number.EPSILON && cents <= MAXIMUM_BID_CENTS ? cents : null;
}

export function isValidPublishBid(bidCents: number | null) {
  return bidCents !== null && bidCents >= MINIMUM_BID_CENTS;
}

export function isValidImageUpload(contentType: unknown, size: unknown) {
  return typeof contentType === "string" && ACCEPTED_IMAGE_TYPES.has(contentType) && typeof size === "number" && Number.isInteger(size) && size > 0 && size <= MAX_IMAGE_BYTES;
}

export function escapeRegex(value: string) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}
