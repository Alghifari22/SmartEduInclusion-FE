import { Pencil, Trash2 } from "lucide-react";

export default function CrudTable({ columns, items, keyField, loading, onEdit, onRemove }) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full text-left text-sm">
        <thead className="border-y bg-slate-50 text-slate-600">
          <tr>
            {columns.map((column) => (
              <th key={column.key} className="px-5 py-3 font-semibold">
                {column.label}
              </th>
            ))}
            <th className="px-5 py-3 text-right font-semibold">Aksi</th>
          </tr>
        </thead>
        <tbody className="divide-y">
          {loading && (
            <tr>
              <td colSpan={columns.length + 1} className="px-5 py-10 text-center text-slate-500">
                Memuat data...
              </td>
            </tr>
          )}
          {!loading && items.length === 0 && (
            <tr>
              <td colSpan={columns.length + 1} className="px-5 py-10 text-center text-slate-500">
                Data belum tersedia
              </td>
            </tr>
          )}
          {!loading &&
            items.map((item) => (
              <tr key={item[keyField]} className="hover:bg-slate-50">
                {columns.map((column) => (
                  <td key={column.key} className="px-5 py-4">
                    {item[column.key] || "-"}
                  </td>
                ))}
                <td className="px-5 py-4">
                  <div className="flex justify-end gap-2">
                    <button
                      type="button"
                      aria-label="Edit"
                      onClick={() => onEdit(item)}
                      className="rounded-lg p-2 text-blue-600 hover:bg-blue-50"
                    >
                      <Pencil size={17} />
                    </button>
                    <button
                      type="button"
                      aria-label="Hapus"
                      onClick={() => onRemove(item)}
                      className="rounded-lg p-2 text-red-600 hover:bg-red-50"
                    >
                      <Trash2 size={17} />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
        </tbody>
      </table>
    </div>
  );
}
