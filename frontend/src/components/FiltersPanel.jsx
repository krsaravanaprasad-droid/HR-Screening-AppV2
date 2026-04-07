export default function FiltersPanel({ filters, setFilters }) {
  const update = (key, value) => setFilters((prev) => ({ ...prev, [key]: value }));

  return (
    <div className="neon-card space-y-3 p-4 text-sm">
      <h2 className="text-lg font-semibold text-neonBlue">Filters</h2>
      <input
        className="w-full rounded border border-zinc-700 bg-black p-2"
        placeholder="Skills (comma separated)"
        value={filters.skills || ""}
        onChange={(e) => update("skills", e.target.value)}
      />
      <div className="grid grid-cols-2 gap-2">
        <input
          className="rounded border border-zinc-700 bg-black p-2"
          placeholder="Min Exp"
          type="number"
          min="0"
          value={filters.minExperience || ""}
          onChange={(e) => update("minExperience", e.target.value)}
        />
        <input
          className="rounded border border-zinc-700 bg-black p-2"
          placeholder="Max Exp"
          type="number"
          min="0"
          value={filters.maxExperience || ""}
          onChange={(e) => update("maxExperience", e.target.value)}
        />
      </div>
      <input
        className="w-full rounded border border-zinc-700 bg-black p-2"
        placeholder="City"
        value={filters.city || ""}
        onChange={(e) => update("city", e.target.value)}
      />
      <input
        className="w-full rounded border border-zinc-700 bg-black p-2"
        placeholder="Country"
        value={filters.country || ""}
        onChange={(e) => update("country", e.target.value)}
      />
      <select
        className="w-full rounded border border-zinc-700 bg-black p-2"
        value={filters.source || ""}
        onChange={(e) => update("source", e.target.value)}
      >
        <option value="">All Sources</option>
        <option>LinkedIn</option>
        <option>Monster</option>
        <option>Dice</option>
      </select>
      <select
        className="w-full rounded border border-zinc-700 bg-black p-2"
        value={filters.seniority || ""}
        onChange={(e) => update("seniority", e.target.value)}
      >
        <option value="">All Seniority</option>
        <option>junior</option>
        <option>mid</option>
        <option>senior</option>
        <option>lead</option>
      </select>
      <p className="text-xs text-zinc-500">Filters are applied during every JD analysis run.</p>
    </div>
  );
}
