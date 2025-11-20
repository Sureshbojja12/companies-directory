import React, { useEffect, useMemo, useState, useRef } from "react";

// ----------------------------- Configuration -----------------------------
// Prefer an explicit Vite env var, otherwise try local json-server by default.
// You can set VITE_API_BASE in a .env file or leave it unset to use the json-server default.
const API_BASE = (import.meta as any).env?.VITE_API_BASE ?? "http://localhost:4000";
const API_ENDPOINT = `${API_BASE}/companies`;
const PAGE_SIZE = 8; // pagination page size

// ----------------------------- Types -----------------------------
type Company = {
  id: number;
  name: string;
  location: string;
  industry: string;
  employees: number;
  founded: number;
  description?: string;
};

// ----------------------------- Utility hooks -----------------------------
function useDebounce<T>(value: T, delay = 300) {
  const [debounced, setDebounced] = useState(value);
  useEffect(() => {
    const id = setTimeout(() => setDebounced(value), delay);
    return () => clearTimeout(id);
  }, [value, delay]);
  return debounced;
}

// ----------------------------- Component -----------------------------
// Return type adjusted to React.ReactElement to avoid "Cannot find namespace 'JSX'" TS error
export default function CompaniesDirectory(): React.ReactElement {
  const [companies, setCompanies] = useState<Company[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // UI state
  const [query, setQuery] = useState("");
  const debouncedQuery = useDebounce(query, 300);
  const [locationFilter, setLocationFilter] = useState("All");
  const [industryFilter, setIndustryFilter] = useState("All");
  const [sortBy, setSortBy] = useState<"name_asc" | "name_desc" | "employees_desc" | "founded_desc">("name_asc");
  const [view, setView] = useState<"cards" | "table">("cards");

  // Pagination
  const [page, setPage] = useState(1);
  const totalPages = useRef(1);

  // Fetch companies
  useEffect(() => {
    let cancelled = false;
    const controller = new AbortController();

    async function fetchCompanies() {
      setLoading(true);
      setError(null);
      try {
        const res = await fetch(API_ENDPOINT, { signal: controller.signal });
        if (!res.ok) throw new Error(`API error ${res.status}`);
        const data = await res.json();
        if (!cancelled) {
          setCompanies(data);
        }
      } catch (err: any) {
        // If fetch fails, fallback to embedded mock data
        // eslint-disable-next-line no-console
        console.warn("API fetch failed, falling back to MOCK_COMPANIES:", err && err.message ? err.message : err);
        setCompanies(MOCK_COMPANIES);
        setError(null); // don't treat fallback as fatal
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    fetchCompanies();

    return () => {
      cancelled = true;
      controller.abort();
    };
  }, []);

  // Derived filter lists
  const locations = useMemo(() => ["All", ...Array.from(new Set(companies.map((c) => c.location)))], [companies]);
  const industries = useMemo(() => ["All", ...Array.from(new Set(companies.map((c) => c.industry)))], [companies]);

  // Filtering, searching, sorting
  const filtered = useMemo(() => {
    let items = companies.slice();
    if (debouncedQuery.trim()) {
      const q = debouncedQuery.toLowerCase();
      items = items.filter((c) => c.name.toLowerCase().includes(q) || (c.description || "").toLowerCase().includes(q));
    }
    if (locationFilter !== "All") items = items.filter((c) => c.location === locationFilter);
    if (industryFilter !== "All") items = items.filter((c) => c.industry === industryFilter);

    switch (sortBy) {
      case "name_asc":
        items.sort((a, b) => a.name.localeCompare(b.name));
        break;
      case "name_desc":
        items.sort((a, b) => b.name.localeCompare(a.name));
        break;
      case "employees_desc":
        items.sort((a, b) => b.employees - a.employees);
        break;
      case "founded_desc":
        items.sort((a, b) => b.founded - a.founded);
        break;
    }

    totalPages.current = Math.max(1, Math.ceil(items.length / PAGE_SIZE));
    if (page > totalPages.current) setPage(1);
    return items;
  }, [companies, debouncedQuery, locationFilter, industryFilter, sortBy, page]);

  const paged = useMemo(() => {
    const start = (page - 1) * PAGE_SIZE;
    return filtered.slice(start, start + PAGE_SIZE);
  }, [filtered, page]);

  // UI helpers
  function resetFilters() {
    setQuery("");
    setLocationFilter("All");
    setIndustryFilter("All");
    setSortBy("name_asc");
    setPage(1);
  }

  if (loading) {
    return (
      <div className="p-6 flex justify-center items-center">
        <div className="text-center">
          <div className="animate-spin w-10 h-10 border-4 border-gray-200 border-t-gray-600 rounded-full mx-auto mb-3" />
          <div className="text-sm text-gray-600">Loading companies...</div>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 max-w-7xl mx-auto">
      <header className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-6">
        <h1 className="text-2xl font-semibold">Companies Directory</h1>
        <div className="flex gap-2 items-center">
          <button
            onClick={() => setView((v) => (v === "cards" ? "table" : "cards"))}
            className="px-3 py-1 rounded-lg border"
            aria-pressed={view === "table"}
          >
            Toggle view
          </button>
          <button onClick={resetFilters} className="px-3 py-1 rounded-lg bg-gray-100 border">
            Reset
          </button>
        </div>
      </header>

      {/* Filters */}
      <section className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search by name or description..."
          className="p-2 border rounded-lg w-full"
        />

        <select value={locationFilter} onChange={(e) => setLocationFilter(e.target.value)} className="p-2 border rounded-lg">
          {locations.map((loc) => (
            <option key={loc} value={loc}>
              {loc}
            </option>
          ))}
        </select>

        <select value={industryFilter} onChange={(e) => setIndustryFilter(e.target.value)} className="p-2 border rounded-lg">
          {industries.map((ind) => (
            <option key={ind} value={ind}>
              {ind}
            </option>
          ))}
        </select>
      </section>

      <section className="flex flex-col md:flex-row md:items-center md:justify-between mb-4 gap-4">
        <div className="text-sm text-gray-600">Showing {filtered.length} result(s)</div>
        <div className="flex items-center gap-3">
          <label className="text-sm">Sort:</label>
          <select value={sortBy} onChange={(e) => setSortBy(e.target.value as any)} className="p-1 border rounded-lg">
            <option value="name_asc">Name A → Z</option>
            <option value="name_desc">Name Z → A</option>
            <option value="employees_desc">Employees (high → low)</option>
            <option value="founded_desc">Newest founded</option>
          </select>
        </div>
      </section>

      {/* Results */}
      {filtered.length === 0 ? (
        <div className="p-6 text-center text-gray-600">No companies match your search/filter.</div>
      ) : view === "cards" ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {paged.map((c) => (
            <article key={c.id} className="p-4 border rounded-lg shadow-sm bg-white">
              <h2 className="font-semibold text-lg">{c.name}</h2>
              <p className="text-sm text-gray-500">{c.industry} • {c.location}</p>
              <p className="mt-2 text-sm text-gray-700">{c.description || "No description available."}</p>
              <div className="mt-3 text-xs text-gray-600 flex justify-between">
                <span>{c.employees} employees</span>
                <span>Founded {c.founded}</span>
              </div>
            </article>
          ))}
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-gray-50">
                <th className="p-2">Name</th>
                <th className="p-2">Industry</th>
                <th className="p-2">Location</th>
                <th className="p-2">Employees</th>
                <th className="p-2">Founded</th>
              </tr>
            </thead>
            <tbody>
              {paged.map((c) => (
                <tr key={c.id} className="border-t">
                  <td className="p-2 align-top">
                    <div className="font-medium">{c.name}</div>
                    <div className="text-xs text-gray-500">{c.description?.slice(0, 80)}</div>
                  </td>
                  <td className="p-2 align-top">{c.industry}</td>
                  <td className="p-2 align-top">{c.location}</td>
                  <td className="p-2 align-top">{c.employees}</td>
                  <td className="p-2 align-top">{c.founded}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Pagination controls */}
      <footer className="mt-6 flex items-center justify-between">
        <div className="text-sm text-gray-600">
          Page {page} of {totalPages.current}
        </div>
        <div className="flex gap-2">
          <button
            onClick={() => setPage((p) => Math.max(1, p - 1))}
            disabled={page === 1}
            className={`px-3 py-1 rounded-lg border ${page === 1 ? "opacity-50 cursor-not-allowed" : ""}`}
          >
            Prev
          </button>
          <button
            onClick={() => setPage((p) => Math.min(totalPages.current, p + 1))}
            disabled={page === totalPages.current}
            className={`px-3 py-1 rounded-lg border ${page === totalPages.current ? "opacity-50 cursor-not-allowed" : ""}`}
          >
            Next
          </button>
        </div>
      </footer>
    </div>
  );
}

// ----------------------------- Mock Data (fallback) -----------------------------
export const MOCK_COMPANIES: Company[] = [
  { id: 1, name: "Aurora Labs", location: "Bengaluru", industry: "Software", employees: 120, founded: 2016, description: "Building developer tools for the modern web." },
  { id: 2, name: "GreenFields Agri", location: "Pune", industry: "Agriculture", employees: 45, founded: 2012, description: "Sustainable farming solutions and IoT for small farms." },
  { id: 3, name: "Nimbus AI", location: "Hyderabad", industry: "AI", employees: 220, founded: 2020, description: "AI-powered analytics for retailers." },
  { id: 4, name: "Solarix Energy", location: "Ahmedabad", industry: "Energy", employees: 80, founded: 2014, description: "Solar installation and energy management." },
  { id: 5, name: "FinPulse", location: "Mumbai", industry: "Fintech", employees: 300, founded: 2018, description: "Payments and lending platform for SMBs." },
  { id: 6, name: "EduNext", location: "Chennai", industry: "EdTech", employees: 60, founded: 2017, description: "Interactive learning platforms for K-12." },
  { id: 7, name: "PackRight", location: "Vadodara", industry: "Manufacturing", employees: 150, founded: 2010, description: "Smart packaging for FMCG companies." },
  { id: 8, name: "Lumen Health", location: "Kochi", industry: "Healthcare", employees: 95, founded: 2015, description: "Telemedicine and healthcare analytics." },
  { id: 9, name: "ByteWave", location: "Bengaluru", industry: "Software", employees: 40, founded: 2019, description: "Low-code tools for internal apps." },
  { id: 10, name: "Orbit Logistics", location: "Pune", industry: "Logistics", employees: 210, founded: 2011, description: "Last-mile delivery optimised with ML." },
  { id: 11, name: "AquaPure", location: "Hyderabad", industry: "Environment", employees: 28, founded: 2013, description: "Water filtration for rural communities." },
  { id: 12, name: "StudioSalt", location: "Mumbai", industry: "Media", employees: 18, founded: 2014, description: "Podcast studio and content production." },
  { id: 13, name: "Quantum Leap", location: "Bengaluru", industry: "Research", employees: 12, founded: 2021, description: "Applied research in quantum algorithms." },
  { id: 14, name: "RetailSync", location: "Chennai", industry: "RetailTech", employees: 72, founded: 2016, description: "Inventory automation for retail chains." },
  { id: 15, name: "CareCompanion", location: "Kochi", industry: "Healthcare", employees: 55, founded: 2019, description: "Homecare monitoring platform." },
];

// ----------------------------- Additional Notes -----------------------------
// - Accessibility: Buttons and inputs include basic aria and visible focus cues from browser + Tailwind.
// - Improvements you can add:
//    * Server-side pagination (if API supports it).
//    * Infinite scroll using IntersectionObserver.
//    * Better state management (Context + useReducer) if app grows.
//    * Unit tests for components.

// End of file
