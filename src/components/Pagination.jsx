export default function Pagination({ currentPage, lastPage, onPageChange }) {
  if (lastPage <= 1) return null;

  const pages = Array.from({ length: lastPage }, (_, index) => index + 1);

  return (
    <nav className="mt-8 flex justify-center gap-2" aria-label="Navigasi halaman">
      {pages.map((page) => (
        <button
          key={page}
          type="button"
          onClick={() => onPageChange(page)}
          aria-current={page === currentPage ? "page" : undefined}
          className={`h-10 w-10 rounded-lg ${
            page === currentPage ? "bg-blue-600 text-white" : "border bg-white"
          }`}
        >
          {page}
        </button>
      ))}
    </nav>
  );
}
