import {
  SKILL_TAXONOMY,
  DOMAIN_KEYWORDS,
  TITLE_NORMALIZATION,
  SENIORITY_PATTERNS
} from "../data/skillTaxonomy.js";
import { normalizeText, tokenize, unique, includesAny, clamp } from "../utils/text.js";

const EXPERIENCE_REGEX = /(\d+)\s*(?:-|to)?\s*(\d+)?\s*\+?\s*years?/i;
const CITY_COUNTRY_REGEX = /\b([A-Za-z][A-Za-z\s]+),\s*([A-Za-z][A-Za-z\s]+)\b/;

const splitSentences = (text) =>
  text
    .split(/[\n\.\!\?;]+/)
    .map((sentence) => sentence.trim())
    .filter(Boolean);

const detectExperienceRange = (jdText) => {
  const match = jdText.match(EXPERIENCE_REGEX);
  if (!match) return { min: 0, max: 30 };

  const min = clamp(Number(match[1]), 0, 40);
  const maxRaw = match[2] ? Number(match[2]) : min + 3;
  const max = clamp(Math.max(min, maxRaw), min, 40);

  return { min, max };
};

const detectLocation = (jdText) => {
  const normalized = normalizeText(jdText);
  const remote = /\bremote\b/i.test(normalized);
  const hybrid = /\bhybrid\b/i.test(normalized);
  const mode = remote ? "Remote" : hybrid ? "Hybrid" : "Onsite";

  const locationAnchor = jdText.match(/(?:location|based in|role in|in)\s*:?\s*([A-Za-z\s]+,\s*[A-Za-z\s]+)/i);
  const match = locationAnchor || jdText.match(CITY_COUNTRY_REGEX);

  if (!match) return { city: "", country: "", mode };

  return {
    city: match[1].trim(),
    country: match[2].trim(),
    mode
  };
};

const detectDomain = (tokens) => {
  let winningDomain = "general";
  let winningScore = 0;

  Object.entries(DOMAIN_KEYWORDS).forEach(([domain, keywords]) => {
    const hits = keywords.filter((keyword) => tokens.includes(keyword.toLowerCase())).length;
    if (hits > winningScore) {
      winningScore = hits;
      winningDomain = domain;
    }
  });

  return winningDomain;
};

const detectSeniority = (jdText) => {
  const normalized = normalizeText(jdText);
  for (const [level, patterns] of Object.entries(SENIORITY_PATTERNS)) {
    if (includesAny(normalized, patterns)) return level;
  }
  return "mid";
};

const detectTitle = (jdText) => {
  const normalized = normalizeText(jdText);
  const titleEntry = Object.entries(TITLE_NORMALIZATION).find(([key, aliases]) =>
    [key, ...aliases].some((variant) => normalized.includes(variant))
  );
  return titleEntry ? titleEntry[0] : "software engineer";
};

const classifySkill = (sentence) => {
  if (/must\s*have|required|mandatory|strong\s*(in|with)?/i.test(sentence)) return "core";
  if (/good\s*to\s*have|nice\s*to\s*have|preferred|plus|bonus/i.test(sentence)) return "secondary";
  return "secondary";
};

const extractSkills = (jdText) => {
  const sentences = splitSentences(jdText);
  const coreSkills = [];
  const secondarySkills = [];
  const synonyms = [];
  const relatedTechnologies = [];

  Object.values(SKILL_TAXONOMY).forEach((entry) => {
    const canonical = entry.synonyms[0];
    let found = false;

    sentences.forEach((sentence) => {
      const normalizedSentence = normalizeText(sentence);
      const skillMatch = entry.synonyms.some((syn) => normalizedSentence.includes(normalizeText(syn)));
      if (!skillMatch) return;
      found = true;

      if (classifySkill(sentence) === "core") coreSkills.push(canonical);
      else secondarySkills.push(canonical);
    });

    if (found) {
      synonyms.push(...entry.synonyms);
      relatedTechnologies.push(...entry.related);
    }
  });

  const uniqueCore = unique(coreSkills);
  const uniqueSecondary = unique(secondarySkills).filter((skill) => !uniqueCore.includes(skill));

  return {
    coreSkills: uniqueCore,
    secondarySkills: uniqueSecondary,
    synonyms: unique(synonyms),
    relatedTechnologies: unique(relatedTechnologies)
  };
};

export const analyzeJobDescription = (jdText) => {
  const tokens = tokenize(jdText);
  const skillSignals = extractSkills(jdText);
  const domain = detectDomain(tokens);
  const title = detectTitle(jdText);

  return {
    normalizedTitle: title,
    ...skillSignals,
    experienceRange: detectExperienceRange(jdText),
    location: detectLocation(jdText),
    seniority: detectSeniority(jdText),
    domain,
    industryKeywords: DOMAIN_KEYWORDS[domain] || []
  };
};
