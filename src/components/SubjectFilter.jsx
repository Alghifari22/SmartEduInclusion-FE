export default function SubjectFilter({ subjects, selectedSubject, allLabel, onChange }) {
  return (
    <div className="mt-10 flex flex-wrap gap-3">
      <FilterButton active={!selectedSubject} onClick={() => onChange("")}>
        {allLabel}
      </FilterButton>
      {subjects.map((subject) => (
        <FilterButton
          key={subject.kode_mapel}
          active={selectedSubject === subject.kode_mapel}
          onClick={() => onChange(subject.kode_mapel)}
        >
          {subject.nama_mapel}
        </FilterButton>
      ))}
    </div>
  );
}

function FilterButton({ active, children, onClick }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`rounded-full px-6 py-2.5 font-semibold ${
        active ? "bg-blue-600 text-white" : "border border-slate-300 bg-white"
      }`}
    >
      {children}
    </button>
  );
}
