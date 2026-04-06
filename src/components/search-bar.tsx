"use client";

import { Search } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";

export function SearchBar({ initialQuery = "", large = false }: { initialQuery?: string; large?: boolean }) {
  const [query, setQuery] = useState(initialQuery);
  const router = useRouter();

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (query.trim()) {
      router.push(`/courses?q=${encodeURIComponent(query.trim())}`);
    }
  };

  return (
    <form onSubmit={handleSearch} className="w-full">
      <div className="relative">
        <Search className={`absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 ${large ? "h-6 w-6" : "h-5 w-5"}`} />
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="O que você quer aprender hoje?"
          className={`w-full border border-gray-200 bg-white rounded-full focus:ring-2 focus:ring-violet-500 focus:border-transparent outline-none transition shadow-sm ${
            large ? "pl-14 pr-6 py-4 text-lg" : "pl-12 pr-5 py-3 text-base"
          }`}
        />
        <button
          type="submit"
          className={`absolute right-2 top-1/2 -translate-y-1/2 bg-violet-600 text-white rounded-full hover:bg-violet-700 transition font-semibold ${
            large ? "px-6 py-2.5 text-base" : "px-5 py-2 text-sm"
          }`}
        >
          Buscar
        </button>
      </div>
    </form>
  );
}
