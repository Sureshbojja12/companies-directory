import React, { useEffect, useMemo, useState } from "react";

type Company = {
  id: number;
  name: string;
  location: string;
  industry: string;
  employees: number;
  founded: number;
};

const CompanyAs: React.FC = () => {
  const [companies, setCompanies] = useState<Company[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // UI state
  const [query, setQuery] = useState("");
  const [industry, setIndustry] = useState<string>("All");
  const [sortBy, setSortBy] = useState<"relevance" | "employees" | "founded">("relevance");
  const [page, setPage] = useState(1);
  const pageSize = 8;

  useEffect(() => {
    setLoading(true);
    fetch("/companies.json")
      .then((r) => {
        if (!r.ok) throw new Error("Failed to load companies.json");
        return r.json();
      })
      .then((data: Company[]) => setCompanies(data))
      .catch((e) => setError(String(e)))
      .finally(() => setLoading(false));
  }, []);

  // derived lists
  const industries = useMemo(() => {
    const set = new Set(companies.map((c) => c.industry));
    return ["All", ...Array.from(set).sort()];
  }, [companies]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    let list = companies.filter((c) =>
      industry === "All" ? true : c.industry === industry
    );

    if (q) {
      list = list.filter(
        (c) =>
          c.name.toLowerCase().includes(q) ||
          c.location.toLowerCase().includes(q) ||
          c.industry.toLowerCase().includes(q)
      );
    }

    if (sortBy === "employees") list.sort((a, b) => b.employees - a.employees);
    if (sortBy === "founded") list.sort((a, b) => a.founded - b.founded);

    return list;
  }, [companies, query, industry, sortBy]);

  const pages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const paginated = useMemo(() => {
    const start = (page - 1) * pageSize;
    return filtered.slice(start, start + pageSize);
  }, [filtered, page]);

  // small helpers
  const resetPage = () => setPage(1);

  useEffect(() => {
    // whenever filters change, reset to first page
    resetPage();
  }, [query, industry, sortBy]);

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-50 to-white py-12 px-6">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <header className="mb-8 flex items-start justify-between gap-6">
          <div>
            <h1 className="text-3xl font-extrabold text-slate-900 flex items-center gap-3">
              <svg className="w-7 h-7 text-indigo-600" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden>
                <rect x="3" y="3" width="7" height="7" rx="1" fill="currentColor" />
                <rect x="14" y="3" width="7" height="7" rx="1" fill="currentColor" />
                <rect x="3" y="14" width="7" height="7" rx="1" fill="currentColor" />
                <rect x="14" y="14" width="7" height="7" rx="1" fill="currentColor" />
              </svg>
              Companies Directory
            </h1>
            <p className="mt-1 text-sm text-slate-500">Search, filter, sort and browse sample companies.</p>
          </div>

          <div className="hidden sm:flex items-center gap-3">
            <div className="text-xs text-slate-500">Showing</div>
            <div className="px-3 py-1 bg-white rounded-full shadow-sm text-sm font-medium">{filtered.length}</div>
            <div className="text-xs text-slate-500">results</div>
          </div>
        </header>

        {/* Controls */}
        <div className="mb-6 grid grid-cols-1 md:grid-cols-3 gap-3">
          <div className="md:col-span-2 flex gap-3">
              <label className="relative flex-1">
              <svg className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden>
                <path d="M21 21l-4.35-4.35" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                <circle cx="10.5" cy="10.5" r="6.5" stroke="currentColor" strokeWidth="2" />
              </svg>
              <input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search name, location or industry..."
                className="w-full pl-10 pr-4 py-2 bg-white border border-slate-200 rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-indigo-200"
              />
            </label>

            <select
              value={industry}
              onChange={(e) => setIndustry(e.target.value)}
              className="w-48 py-2 px-3 bg-white border border-slate-200 rounded-lg shadow-sm focus:outline-none"
            >
              {industries.map((i) => (
                <option key={i} value={i}>
                  {i}
                </option>
              ))}
            </select>

            <button
              onClick={() => setIndustry("All")}
              className="px-3 py-2 bg-white border border-slate-200 rounded-lg shadow-sm text-sm"
              title="Reset Industry"
            >
              <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden>
                <path d="M4 6h16M10 12h4M6 18h12" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </button>
          </div>

          <div className="flex items-center gap-3">
            <label className="text-sm text-slate-500">Sort</label>
            <div className="inline-flex items-center gap-2 bg-white border border-slate-200 rounded-lg px-2 py-1 shadow-sm">
              <button
                onClick={() => setSortBy("relevance")}
                className={`px-3 py-1 rounded text-sm ${sortBy === "relevance" ? "bg-indigo-50 text-indigo-700" : "text-slate-600"}`}
              >
                Relevance
              </button>
              <button
                onClick={() => setSortBy("employees")}
                className={`px-3 py-1 rounded text-sm ${sortBy === "employees" ? "bg-indigo-50 text-indigo-700" : "text-slate-600"}`}
                title="Sort by employees (desc)"
              >
                <span className="inline -mr-1">↕</span> Employees
              </button>
              <button
                onClick={() => setSortBy("founded")}
                className={`px-3 py-1 rounded text-sm ${sortBy === "founded" ? "bg-indigo-50 text-indigo-700" : "text-slate-600"}`}
                title="Sort by founding year (asc)"
              >
                Founded
              </button>
            </div>
          </div>
        </div>

        {/* Main content */}
        <main>
          {loading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {Array.from({ length: pageSize }).map((_, i) => (
                <div key={i} className="p-4 bg-white rounded-lg shadow animate-pulse h-36" />
              ))}
            </div>
          ) : error ? (
            <div className="p-6 bg-rose-50 text-rose-700 rounded">Error: {error}</div>
          ) : filtered.length === 0 ? (
            <div className="p-8 bg-white rounded-lg shadow text-center text-slate-600">No companies match your search.</div>
          ) : (
            <>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                {paginated.map((c) => (
                  <article
                    key={c.id}
                    className="p-4 bg-white rounded-2xl shadow hover:shadow-lg border border-transparent hover:border-slate-100"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <div className="text-xs uppercase tracking-wide text-slate-400">{c.industry}</div>
                        <div className="mt-1 text-lg font-semibold text-slate-900">{c.name}</div>
                        <div className="mt-2 text-sm text-slate-500">{c.location}</div>
                      </div>

                      <div className="text-right">
                        <div className="text-sm font-semibold text-slate-700">{c.employees.toLocaleString()}</div>
                        <div className="text-xs text-slate-400">Founded {c.founded}</div>
                      </div>
                    </div>

                    <div className="mt-3 flex items-center gap-2">
                      <span className="inline-block px-2 py-1 text-xs bg-indigo-50 rounded-full text-indigo-700">Employees</span>
                      <span className="text-xs text-slate-400">•</span>
                      <span className="text-xs text-slate-400">{c.location}</span>
                    </div>
                  </article>
                ))}
              </div>

              {/* Pagination */}
              <div className="mt-6 flex items-center justify-between">
                <div className="text-sm text-slate-500">Page {page} of {pages}</div>
                <div className="inline-flex items-center gap-2">
                    <button
                      onClick={() => setPage((p) => Math.max(1, p - 1))}
                      disabled={page === 1}
                      className="inline-flex items-center gap-2 px-3 py-1 bg-white border rounded-lg shadow-sm disabled:opacity-50"
                    >
                      Prev
                    </button>

                  <div className="hidden sm:flex items-center gap-2">
                    {Array.from({ length: pages }).slice(0, 6).map((_, idx) => (
                      <button
                        key={idx}
                        onClick={() => setPage(idx + 1)}
                        className={`px-3 py-1 rounded ${page === idx + 1 ? "bg-indigo-600 text-white" : "bg-white"}`}
                      >
                        {idx + 1}
                      </button>
                    ))}
                    {pages > 6 && <div className="px-2 text-sm text-slate-400">…</div>}
                  </div>

                   <button
                     onClick={() => setPage((p) => Math.min(pages, p + 1))}
                     disabled={page === pages}
                     className="inline-flex items-center gap-2 px-3 py-1 bg-white border rounded-lg shadow-sm disabled:opacity-50"
                   >
                     Next
                   </button>
                </div>
              </div>
            </>
          )}
        </main>
      </div>
    </div>
  );
}

export default CompanyAs;

