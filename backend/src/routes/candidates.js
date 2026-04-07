import { Router } from "express";
import { CANDIDATES } from "../data/candidates.js";
import { analyzeJobDescription } from "../services/jdAnalyzer.js";
import { matchCandidates, generateBooleanQuery } from "../services/matcher.js";

const router = Router();

router.get("/candidates", (_req, res) => {
  res.json({ candidates: CANDIDATES });
});

router.post("/analyze-jd", (req, res) => {
  const { jobDescription = "" } = req.body;
  if (!jobDescription.trim()) {
    return res.status(400).json({ message: "jobDescription is required" });
  }

  const intelligence = analyzeJobDescription(jobDescription);
  const booleanQuery = generateBooleanQuery(intelligence);

  return res.json({ intelligence, booleanQuery });
});

router.post("/match-candidates", (req, res) => {
  const { intelligence, filters = {} } = req.body;

  if (!intelligence || typeof intelligence !== "object") {
    return res.status(400).json({ message: "intelligence payload is required" });
  }

  const matches = matchCandidates(intelligence, filters);
  return res.json({ candidates: matches });
});

export default router;
