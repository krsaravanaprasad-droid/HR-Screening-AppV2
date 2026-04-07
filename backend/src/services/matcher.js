import { CANDIDATES } from "../data/candidates.js";
import { SKILL_TAXONOMY } from "../data/skillTaxonomy.js";
import { normalizeText, unique, safeNumber, clamp } from "../utils/text.js";

const maxScores = {
  skills: 50,
  experience: 20,
  location: 15,
  role: 10,
  domain: 5
};

const roleBuckets = {
  junior: ["junior", "entry"],
  mid: ["engineer", "developer", "analyst"],
  senior: ["senior", "sr"],
  lead: ["lead", "principal", "staff"]
};

const taxonomyEntries = Object.values(SKILL_TAXONOMY);

const normalizeSkill = (skill) => {
  const normalized = normalizeText(skill);
  const hit = taxonomyEntries.find((entry) =>
    entry.synonyms.some((synonym) => normalizeText(synonym) === normalized)
  );

  return hit ? normalizeText(hit.synonyms[0]) : normalized;
};

const expandSkill = (skill) => {
  const normalized = normalizeSkill(skill);
  const hit = taxonomyEntries.find((entry) => normalizeText(entry.synonyms[0]) === normalized);
  if (!hit) return [normalized];

  return unique([...hit.synonyms, ...hit.related].map((value) => normalizeText(value)));
};

const calculateSkillsScore = (candidate, intelligence) => {
  const candidateSkills = candidate.skills.map((s) => normalizeSkill(s));
  const core = intelligence.coreSkills.map((s) => normalizeSkill(s));
  const secondary = intelligence.secondarySkills.map((s) => normalizeSkill(s));
  const missingSkills = [];

  const coreWeight = 0.75;
  const secondaryWeight = 0.25;

  let coreHit = 0;
  let secondaryHit = 0;

  core.forEach((skill) => {
    const semanticSet = expandSkill(skill);
    const isMatch = semanticSet.some(
      (token) => candidateSkills.includes(token) || candidate.skills.map(normalizeText).includes(token)
    );

    if (isMatch) coreHit += 1;
    else missingSkills.push(skill);
  });

  secondary.forEach((skill) => {
    const semanticSet = expandSkill(skill);
    if (
      semanticSet.some(
        (token) => candidateSkills.includes(token) || candidate.skills.map(normalizeText).includes(token)
      )
    ) {
      secondaryHit += 1;
    }
  });

  const coreScore = core.length ? (coreHit / core.length) * coreWeight : coreWeight;
  const secondaryScore = secondary.length
    ? (secondaryHit / secondary.length) * secondaryWeight
    : secondaryWeight;

  const penalty = missingSkills.length * 2;
  const raw = clamp((coreScore + secondaryScore) * maxScores.skills - penalty, 0, maxScores.skills);

  return {
    score: Number(raw.toFixed(2)),
    missingSkills
  };
};

const calculateExperienceScore = (candidate, intelligence) => {
  const { min, max } = intelligence.experienceRange;
  const years = safeNumber(candidate.experience);

  if (years >= min && years <= max) return maxScores.experience;
  if (years > max) return clamp(maxScores.experience - (years - max) * 1.5, 10, maxScores.experience);
  return clamp(maxScores.experience - (min - years) * 4, 0, maxScores.experience);
};

const calculateLocationScore = (candidate, intelligence) => {
  const mode = intelligence.location.mode;
  if (mode === "Remote") return maxScores.location;

  const cityMatch =
    normalizeText(candidate.location.city) === normalizeText(intelligence.location.city) ? 8 : 0;
  const countryMatch =
    normalizeText(candidate.location.country) === normalizeText(intelligence.location.country) ? 7 : 0;

  return cityMatch + countryMatch;
};

const calculateRoleScore = (candidate, intelligence) => {
  const title = normalizeText(candidate.title);
  const targetTitle = normalizeText(intelligence.normalizedTitle);
  const seniorityTerms = roleBuckets[intelligence.seniority] || [];

  let score = title.includes(targetTitle) ? 6 : 0;
  if (seniorityTerms.some((term) => title.includes(term))) score += 4;

  return clamp(score, 0, maxScores.role);
};

const calculateDomainScore = (candidate, intelligence) => {
  const summary = normalizeText(candidate.summary);
  const domain = normalizeText(intelligence.domain);
  return summary.includes(domain) ? maxScores.domain : 2;
};

const buildStrengths = (breakdown, intelligence) => {
  const strengths = [];

  if (breakdown.skills > 35) strengths.push("Strong skill alignment with core stack");
  if (breakdown.experience >= 16) strengths.push("Experience level aligns with target range");
  if (breakdown.location >= 10) strengths.push(`Location compatible (${intelligence.location.mode})`);
  if (breakdown.role >= 7) strengths.push("Role and seniority relevance is high");

  return strengths;
};

export const scoreCandidate = (candidate, intelligence) => {
  const skills = calculateSkillsScore(candidate, intelligence);
  const experience = calculateExperienceScore(candidate, intelligence);
  const location = calculateLocationScore(candidate, intelligence);
  const role = calculateRoleScore(candidate, intelligence);
  const domain = calculateDomainScore(candidate, intelligence);

  const breakdown = {
    skills: Number(skills.score.toFixed(2)),
    experience: Number(experience.toFixed(2)),
    location: Number(location.toFixed(2)),
    role: Number(role.toFixed(2)),
    domain: Number(domain.toFixed(2))
  };

  const matchScore = Number(
    Object.values(breakdown)
      .reduce((sum, value) => sum + value, 0)
      .toFixed(2)
  );

  return {
    ...candidate,
    matchScore,
    breakdown,
    missingSkills: skills.missingSkills,
    strengths: buildStrengths(breakdown, intelligence)
  };
};

export const matchCandidates = (intelligence, filters = {}) => {
  const enriched = CANDIDATES.map((candidate) => scoreCandidate(candidate, intelligence));

  return enriched
    .filter((candidate) => {
      const hasSkills =
        !filters.skills?.length ||
        filters.skills.every((skill) =>
          candidate.skills.map((s) => normalizeSkill(s)).includes(normalizeSkill(skill))
        );
      const hasExperience =
        !filters.minExperience || candidate.experience >= safeNumber(filters.minExperience);
      const withinExperience =
        !filters.maxExperience || candidate.experience <= safeNumber(filters.maxExperience, 100);
      const locationCity =
        !filters.city || normalizeText(candidate.location.city) === normalizeText(filters.city);
      const locationCountry =
        !filters.country || normalizeText(candidate.location.country) === normalizeText(filters.country);
      const sourceMatch = !filters.source || candidate.source === filters.source;
      const seniorityMatch =
        !filters.seniority || normalizeText(candidate.title).includes(normalizeText(filters.seniority));

      return (
        hasSkills &&
        hasExperience &&
        withinExperience &&
        locationCity &&
        locationCountry &&
        sourceMatch &&
        seniorityMatch
      );
    })
    .sort((a, b) => b.matchScore - a.matchScore);
};

export const generateBooleanQuery = (intelligence) => {
  const title = `"${intelligence.normalizedTitle}"`;
  const skills = intelligence.coreSkills.length
    ? intelligence.coreSkills.map((s) => `"${s}"`).join(" AND ")
    : intelligence.secondarySkills.map((s) => `"${s}"`).join(" AND ");
  const locationParts = [intelligence.location.city, intelligence.location.country].filter(Boolean);
  const location = locationParts.length
    ? `(${locationParts.map((l) => `"${l}"`).join(" OR ")})`
    : "";

  return [`(${title}${skills ? ` AND ${skills}` : ""})`, location ? `AND ${location}` : ""]
    .filter(Boolean)
    .join(" ");
};
