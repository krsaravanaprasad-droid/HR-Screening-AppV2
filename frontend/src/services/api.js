const API_BASE = 'http://localhost:4000/api';

export const analyzeJD = async (jobDescription) => {
  const res = await fetch(`${API_BASE}/analyze-jd`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ jobDescription })
  });

  if (!res.ok) throw new Error('Failed to analyze JD');
  return res.json();
};

export const matchCandidates = async (intelligence, filters) => {
  const res = await fetch(`${API_BASE}/match-candidates`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ intelligence, filters })
  });

  if (!res.ok) throw new Error('Failed to match candidates');
  return res.json();
};

export const fetchCandidates = async () => {
  const res = await fetch(`${API_BASE}/candidates`);
  if (!res.ok) throw new Error('Failed to fetch candidates');
  return res.json();
};
