const accentMap = {
  neonBlue: 'border-neonBlue text-neonBlue',
  neonGreen: 'border-neonGreen text-neonGreen'
};

const TagGroup = ({ title, values, accent = 'neonBlue' }) => (
  <div>
    <p className="mb-2 text-xs uppercase tracking-wide text-zinc-400">{title}</p>
    <div className="flex flex-wrap gap-2">
      {values?.length ? (
        values.map((value) => (
          <span key={value} className={`rounded-full border px-2 py-1 text-xs ${accentMap[accent] || accentMap.neonBlue}`}>
            {value}
          </span>
        ))
      ) : (
        <span className="text-xs text-zinc-500">Not detected</span>
      )}
    </div>
  </div>
);

export default function IntelligencePanel({ intelligence, booleanQuery }) {
  if (!intelligence) {
    return <div className="neon-card p-4 text-sm text-zinc-400">Analyze a JD to view extracted intelligence.</div>;
  }

  return (
    <div className="neon-card space-y-4 p-4 text-sm">
      <h2 className="text-lg font-semibold text-neonGreen">JD Intelligence</h2>
      <div className="grid grid-cols-2 gap-2 text-xs">
        <span>Title: <b>{intelligence.normalizedTitle}</b></span>
        <span>Seniority: <b>{intelligence.seniority}</b></span>
        <span>Exp: <b>{intelligence.experienceRange.min}-{intelligence.experienceRange.max}</b></span>
        <span>Domain: <b>{intelligence.domain}</b></span>
        <span>Mode: <b>{intelligence.location.mode}</b></span>
        <span>Location: <b>{intelligence.location.city || '-'}, {intelligence.location.country || '-'}</b></span>
      </div>
      <TagGroup title="Must-have Skills" values={intelligence.coreSkills} accent="neonGreen" />
      <TagGroup title="Good-to-have" values={intelligence.secondarySkills} />
      <TagGroup title="Synonyms" values={intelligence.synonyms} />
      <TagGroup title="Related Technologies" values={intelligence.relatedTechnologies} />
      <TagGroup title="Industry Keywords" values={intelligence.industryKeywords} />

      <div>
        <p className="mb-2 text-xs uppercase tracking-wide text-zinc-400">Boolean Query</p>
        <div className="rounded-md border border-zinc-700 bg-black/70 p-2 text-xs text-neonBlue">{booleanQuery}</div>
      </div>
    </div>
  );
}
