export const normalizeText = (value = "") => value.toLowerCase().trim();

export const tokenize = (text = "") =>
  normalizeText(text)
    .replace(/[^a-z0-9\s+/#.-]/g, " ")
    .split(/\s+/)
    .filter(Boolean);

export const unique = (arr = []) => [...new Set(arr.filter(Boolean))];

export const includesAny = (text, patterns = []) => patterns.some((pattern) => pattern.test(text));

export const clamp = (value, min, max) => Math.min(Math.max(value, min), max);

export const safeNumber = (value, fallback = 0) => {
  const number = Number(value);
  return Number.isFinite(number) ? number : fallback;
};
