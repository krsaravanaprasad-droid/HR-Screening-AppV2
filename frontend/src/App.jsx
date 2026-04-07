import { useState } from 'react';
import JDInput from './components/JDInput';
import FiltersPanel from './components/FiltersPanel';
import IntelligencePanel from './components/IntelligencePanel';
import CandidateCard from './components/CandidateCard';
import { analyzeJD, matchCandidates } from './services/api';

export default function App() {
  const [loading, setLoading] = useState(false);
  const [intelligence, setIntelligence] = useState(null);
  const [booleanQuery, setBooleanQuery] = useState('');
  const [filters, setFilters] = useState({});
  const [candidates, setCandidates] = useState([]);

  const handleAnalyze = async (jd) => {
    setLoading(true);
    try {
      const analysis = await analyzeJD(jd);
      setIntelligence(analysis.intelligence);
      setBooleanQuery(analysis.booleanQuery);

      const parsedFilters = {
        ...filters,
        skills: filters.skills ? filters.skills.split(',').map((s) => s.trim()).filter(Boolean) : []
      };
      const matched = await matchCandidates(analysis.intelligence, parsedFilters);
      setCandidates(matched.candidates);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-black px-4 py-5 text-zinc-100">
      <div className="mx-auto grid max-w-7xl gap-4 lg:grid-cols-[280px_1fr_350px]">
        <div className="space-y-4">
          <FiltersPanel filters={filters} setFilters={setFilters} />
        </div>

        <div className="space-y-4">
          <JDInput onAnalyze={handleAnalyze} loading={loading} />
          <div className="grid gap-4">
            {candidates.map((candidate) => (
              <CandidateCard key={candidate.id} candidate={candidate} />
            ))}
            {!candidates.length && (
              <div className="neon-card p-8 text-center text-zinc-400">No candidates matched yet. Analyze a JD.</div>
            )}
          </div>
        </div>

        <div>
          <IntelligencePanel intelligence={intelligence} booleanQuery={booleanQuery} />
        </div>
      </div>
    </div>
  );
}
