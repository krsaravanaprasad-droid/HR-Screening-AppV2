const API_BASE = import.meta.env.VITE_API_BASE_URL || 'http://localhost:4000/api';

const parseJson = async (res) => {
  const body = await res.json().catch(() => ({}));

  if (!res.ok) {
    const message = body?.message || 'Unexpected server error';
    throw new Error(message);
  }

  return body;
};

export const analyzeJD = async (jobDescription) => {
  const res = await fetch(`${API_BASE}/analyze-jd`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ jobDescription })
  });

  return parseJson(res);
};

export const matchCandidates = async (intelligence, filters) => {
  const res = await fetch(`${API_BASE}/match-candidates`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ intelligence, filters })
  });

  return parseJson(res);
};

export const fetchCandidates = async () => {
  const res = await fetch(`${API_BASE}/candidates`);
  return parseJson(res);
};
