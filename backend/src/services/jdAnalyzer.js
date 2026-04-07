import {
  SKILL_TAXONOMY,
  DOMAIN_KEYWORDS,
  TITLE_NORMALIZATION,
  SENIORITY_PATTERNS
} from "../data/skillTaxonomy.js";
import { normalizeText, tokenize, unique, includesAny } from "../utils/text.js";

const EXPERIENCE_REGEX = /(\d+)\s*[-to]{0,3}\s*(\d+)?\s*\+?\s*years?/i;
const LOCATION_REGEX = /\b([A-Za-z\s]+),\s*([A-Za-z\s]+)\b/;

const detectExperienceRange = (jdText) => {
  const match = jdText.match(EXPERIENCE_REGEX);
  if (!match) return { min: 0, max: 30 };
  const min = Number(match[1]);
  const max = match[2] ? Number(match[2]) : min + 3;
  return { min, max };
};

const detectLocation = (jdText) => {
  const normalized = normalizeText(jdText);
  const remote = /\bremote\b/i.test(normalized);
  const hybrid = /\bhybrid\b/i.test(normalized);
  const match = jdText.match(LOCATION_REGEX);

  if (!match) {
    return { city: "", country: "", mode: remote ? "Remote" : hybrid ? "Hybrid" : "Onsite" };
  }

  return {
    city: match[1].trim(),
    country: match[2].trim(),
    mode: remote ? "Remote" : hybrid ? "Hybrid" : "Onsite"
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

const extractSkills = (jdText) => {
  const normalized = normalizeText(jdText);
  const mustSignal = /must\s*have|required|mandatory|strong/i;

  const coreSkills = [];
  const secondarySkills = [];
  const synonyms = [];
  const relatedTechnologies = [];

  Object.values(SKILL_TAXONOMY).forEach((entry) => {
    const found = entry.synonyms.some((syn) => normalized.includes(normalizeText(syn)));
    if (!found) return;

    const canonical = entry.synonyms[0];
    if (mustSignal.test(jdText)) coreSkills.push(canonical);
    else secondarySkills.push(canonical);

    synonyms.push(...entry.synonyms);
    relatedTechnologies.push(...entry.related);
  });

  return {
    coreSkills: unique(coreSkills),
    secondarySkills: unique(secondarySkills),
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
