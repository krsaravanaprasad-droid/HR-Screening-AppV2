import { useState } from 'react';

const defaultJD = `We are hiring a Senior Java Developer with 5-8 years experience for Austin, USA. Must have Java, Spring Boot, Microservices, AWS. Good to have SQL and Docker. Domain: FinTech. Hybrid role.`;

export default function JDInput({ onAnalyze, loading }) {
  const [jd, setJd] = useState(defaultJD);

  return (
    <div className="neon-card p-4">
      <h1 className="text-xl font-semibold text-neonBlue">Smart HR Candidate Screening</h1>
      <textarea
        className="mt-3 h-36 w-full rounded-md border border-zinc-700 bg-black/80 p-3 text-sm outline-none focus:border-neonBlue"
        value={jd}
        onChange={(e) => setJd(e.target.value)}
        placeholder="Paste Job Description..."
      />
      <button
        onClick={() => onAnalyze(jd)}
        disabled={loading}
        className="mt-3 rounded-md bg-neonGreen px-4 py-2 font-semibold text-black transition hover:brightness-110 disabled:opacity-60"
      >
        {loading ? 'Analyzing...' : 'Analyze JD'}
      </button>
    </div>
  );
}
