export const normalizeText = (value = "") => value.toLowerCase().trim();

export const tokenize = (text = "") =>
  normalizeText(text)
    .replace(/[^a-z0-9\s+]/g, " ")
    .split(/\s+/)
    .filter(Boolean);

export const unique = (arr = []) => [...new Set(arr.filter(Boolean))];

export const includesAny = (text, patterns = []) => patterns.some((pattern) => pattern.test(text));
