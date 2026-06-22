export default function CrudForm({ fields, form, editing, saving, onChange, onCancel, onSubmit }) {
  const visibleFields = fields.filter((field) => !field.show || field.show(form, editing));

  return (
    <form onSubmit={onSubmit} className="grid gap-4 sm:grid-cols-2">
      {visibleFields.map((field) => (
        <FormField
          key={field.name}
          field={field}
          form={form}
          editing={editing}
          onChange={onChange}
        />
      ))}
      <div className="mt-2 flex justify-end gap-3 sm:col-span-2">
        <button type="button" onClick={onCancel} className="rounded-xl border px-5 py-2.5">
          Batal
        </button>
        <button
          type="submit"
          disabled={saving}
          className="rounded-xl bg-blue-600 px-5 py-2.5 font-semibold text-white disabled:bg-blue-300"
        >
          {saving ? "Menyimpan..." : "Simpan"}
        </button>
      </div>
    </form>
  );
}

function FormField({ field, form, editing, onChange }) {
  const value = form[field.name] ?? "";
  const required = typeof field.required === "function" ? field.required(form) : field.required;
  const className =
    "w-full rounded-xl border border-slate-300 px-3 py-2.5 outline-none focus:border-blue-500 disabled:bg-slate-100";

  return (
    <label className={field.full ? "sm:col-span-2" : ""}>
      <span className="mb-1.5 block text-sm font-medium">{field.label}</span>
      {field.type === "select" && (
        <select value={value} onChange={(event) => onChange(field.name, event.target.value)} required={required} className={className}>
          <option value="">Pilih {field.label}</option>
          {field.options.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
      )}
      {field.type === "textarea" && (
        <textarea value={value} onChange={(event) => onChange(field.name, event.target.value)} required={required} rows="3" className={className} />
      )}
      {field.type === "file" && (
        <input type="file" accept={field.accept} onChange={(event) => onChange(field.name, event.target.files?.[0] ?? null)} className={className} />
      )}
      {field.type !== "select" && field.type !== "textarea" && field.type !== "file" && (
        <input
          type={field.type ?? "text"}
          value={value}
          onChange={(event) => onChange(field.name, event.target.value)}
          required={required}
          disabled={field.disabled?.(editing)}
          minLength={field.minLength}
          className={className}
        />
      )}
    </label>
  );
}
