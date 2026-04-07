export const SKILL_TAXONOMY = {
  java: {
    synonyms: ["java", "core java", "java se"],
    related: ["spring", "spring boot", "hibernate", "microservices", "junit", "maven"]
  },
  javascript: {
    synonyms: ["javascript", "js", "ecmascript"],
    related: ["node.js", "react", "typescript", "express", "next.js"]
  },
  python: {
    synonyms: ["python", "cpython"],
    related: ["pandas", "numpy", "fastapi", "django", "flask", "etl"]
  },
  sql: {
    synonyms: ["sql", "mysql", "postgresql", "tsql"],
    related: ["data modeling", "query tuning", "etl", "data warehouse"]
  },
  aws: {
    synonyms: ["aws", "amazon web services"],
    related: ["ec2", "s3", "lambda", "cloudformation", "eks"]
  },
  devops: {
    synonyms: ["devops", "sre"],
    related: ["docker", "kubernetes", "jenkins", "terraform", "ci/cd"]
  },
  data_analyst: {
    synonyms: ["data analyst", "bi analyst"],
    related: ["sql", "python", "power bi", "tableau", "etl", "excel"]
  },
  react: {
    synonyms: ["react", "react.js", "reactjs"],
    related: ["redux", "typescript", "frontend architecture", "vite", "jest"]
  }
};

export const DOMAIN_KEYWORDS = {
  fintech: ["fintech", "payments", "wallet", "risk scoring", "kyc", "fraud"],
  banking: ["banking", "core banking", "loan", "credit", "compliance"],
  healthcare: ["healthcare", "hipaa", "emr", "ehr", "patient", "clinical"],
  ecommerce: ["e-commerce", "checkout", "catalog", "marketplace", "conversion"],
  cybersecurity: ["security", "siem", "soc", "threat", "vulnerability"]
};

export const TITLE_NORMALIZATION = {
  "software engineer": ["software developer", "application developer", "sde"],
  "java developer": ["backend java engineer", "java software engineer"],
  "data analyst": ["bi analyst", "analytics specialist"],
  "full stack engineer": ["full stack developer", "fullstack engineer"],
  "devops engineer": ["site reliability engineer", "platform engineer"]
};

export const SENIORITY_PATTERNS = {
  junior: [/\bjunior\b/i, /\bentry\s*level\b/i, /0-2\s*years/i],
  mid: [/\bmid\b/i, /\bintermediate\b/i, /3-5\s*years/i],
  senior: [/\bsenior\b/i, /\b5\+?\s*years\b/i, /\blead\b/i],
  lead: [/\blead\b/i, /\bprincipal\b/i, /\bstaff\b/i]
};
