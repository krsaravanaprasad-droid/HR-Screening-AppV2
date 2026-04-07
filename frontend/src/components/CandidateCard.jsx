export default function CandidateCard({ candidate }) {
  return (
    <div className="neon-card space-y-3 p-4">
      <div className="flex items-start justify-between">
        <div>
          <h3 className="text-lg font-semibold text-white">{candidate.name}</h3>
          <p className="text-sm text-zinc-300">{candidate.title}</p>
          <p className="text-xs text-zinc-500">{candidate.experience} years • {candidate.location.city}, {candidate.location.country}</p>
        </div>
        <div className="rounded-full border border-neonGreen px-3 py-1 text-sm font-bold text-neonGreen">
          {candidate.matchScore}
        </div>
      </div>

      <div className="flex flex-wrap gap-2 text-xs">
        {candidate.skills.map((skill) => (
          <span key={skill} className="rounded-full border border-neonBlue px-2 py-1 text-neonBlue">{skill}</span>
        ))}
      </div>

      {candidate.missingSkills?.length > 0 && (
        <div>
          <p className="text-xs uppercase tracking-wide text-zinc-400">Missing Skills</p>
          <div className="mt-1 flex flex-wrap gap-2">
            {candidate.missingSkills.map((skill) => (
              <span key={skill} className="rounded-full border border-neonRed px-2 py-1 text-xs text-neonRed">{skill}</span>
            ))}
          </div>
        </div>
      )}

      <div className="grid grid-cols-5 gap-2 text-[11px] text-zinc-300">
        {Object.entries(candidate.breakdown).map(([key, value]) => (
          <div key={key} className="rounded bg-black/70 p-2 text-center">
            <p className="uppercase text-zinc-500">{key}</p>
            <p className="font-semibold text-neonGreen">{value}</p>
          </div>
        ))}
      </div>

      <p className="text-xs text-zinc-400">{candidate.summary}</p>
      <p className="text-xs text-zinc-500">Source: <span className="text-neonBlue">{candidate.source}</span></p>
      <a className="text-sm text-neonGreen underline" target="_blank" rel="noreferrer" href={candidate.profileUrl}>
        Open Profile
      </a>
    </div>
  );
}
