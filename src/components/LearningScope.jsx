export function CurriculumFilters({ preview }) {
  const { paths, selection, choose, error } = preview;
  const fields = ['occupation', 'level', 'trade'];
  return <div className="my-2 flex flex-wrap gap-2" aria-label="Admin curriculum preview">
    {fields.map((field, i) => {
      const options = new Map(paths.filter(path => fields.slice(0, i).every((parent, index) =>
        path[parent + '_id'] === selection[index]) && path[field + '_id']).map(row => [row[field + '_id'], row[field]]));
      return <label key={field} className="grid gap-1 text-xs font-bold capitalize">{field}
        <select aria-label={field[0].toUpperCase() + field.slice(1)} className="max-w-52 rounded border border-slate-300 bg-white px-2 py-1 text-slate-900"
          value={selection[i] || ''} disabled={!options.size} onChange={e => choose(fields.map((_, j) => j < i ? selection[j] : j === i ? e.target.value : ''))}>
          <option value="">Choose {field}</option>{[...options].map(([id,name]) => <option key={id} value={id}>{name}</option>)}
        </select></label>;
    })}
    {error && <p role="alert">{error}</p>}
  </div>;
}
