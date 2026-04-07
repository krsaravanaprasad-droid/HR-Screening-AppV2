import { useMemo, useState } from 'react';
import JDInput from './components/JDInput';
import FiltersPanel from './components/FiltersPanel';
import IntelligencePanel from './components/IntelligencePanel';
import CandidateCard from './components/CandidateCard';
import { analyzeJD, matchCandidates } from './services/api';

const parseFilters = (filters) => ({
  ...filters,
  skills: filters.skills
    ? filters.skills
        .split(',')
        .map((skill) => skill.trim())
        .filter(Boolean)
    : [],
  minExperience: filters.minExperience || undefined,
  maxExperience: filters.maxExperience || undefined
});

export default function App() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [intelligence, setIntelligence] = useState(null);
  const [booleanQuery, setBooleanQuery] = useState('');
  const [filters, setFilters] = useState({});
  const [candidates, setCandidates] = useState([]);

  const filterSummary = useMemo(() => {
    const activeFilters = Object.entries(parseFilters(filters)).filter(([, value]) =>
      Array.isArray(value) ? value.length : Boolean(value)
    );

    return activeFilters.length ? `${activeFilters.length} active filter(s)` : 'No active filters';
  }, [filters]);

  const handleAnalyze = async (jd) => {
    setLoading(true);
    setError('');

    try {
      const analysis = await analyzeJD(jd);
      setIntelligence(analysis.intelligence);
      setBooleanQuery(analysis.booleanQuery);

      const matched = await matchCandidates(analysis.intelligence, parseFilters(filters));
      setCandidates(matched.candidates);
    } catch (requestError) {
      setError(requestError.message || 'Unable to analyze the JD right now.');
      setCandidates([]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-black px-4 py-5 text-zinc-100">
      <div className="mx-auto grid max-w-7xl gap-4 lg:grid-cols-[280px_1fr_350px]">
        <div className="space-y-4">
          <FiltersPanel filters={filters} setFilters={setFilters} />
          <div className="rounded border border-zinc-800 bg-zinc-900/70 p-3 text-xs text-zinc-400">{filterSummary}</div>
        </div>

        <div className="space-y-4">
          <JDInput onAnalyze={handleAnalyze} loading={loading} />
          {error ? <div className="rounded border border-neonRed p-3 text-sm text-neonRed">{error}</div> : null}
          <div className="grid gap-4">
            {candidates.map((candidate) => (
              <CandidateCard key={candidate.id} candidate={candidate} />
            ))}
            {!candidates.length && !error && (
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
