"use client";

import { Search, X } from "lucide-react";
import { CATEGORIES, EMPLOYMENT_TYPES } from "@/lib/types";

interface FilterState {
  search: string;
  category: string;
  employmentType: string;
}

interface Props {
  filters: FilterState;
  onChange: (filters: FilterState) => void;
}

export default function FilterBar({ filters, onChange }: Props) {
  function set(key: keyof FilterState, value: string) {
    onChange({ ...filters, [key]: value });
  }

  const hasActiveFilter = filters.category !== "전체" || filters.employmentType !== "전체" || filters.search !== "";

  return (
    <div className="flex flex-col gap-3">
      {/* Search */}
      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
        <input
          value={filters.search}
          onChange={(e) => set("search", e.target.value)}
          placeholder="기업명 또는 포지션 검색"
          className="w-full pl-9 pr-4 py-2 rounded-lg border border-gray-200 text-sm text-gray-800 placeholder-gray-400 outline-none focus:ring-2 focus:ring-blue-200 focus:border-blue-400 bg-white"
        />
      </div>

      {/* Filter chips */}
      <div className="flex items-center gap-2 flex-wrap">
        <select
          value={filters.category}
          onChange={(e) => set("category", e.target.value)}
          className="px-3 py-1.5 rounded-full border border-gray-200 text-xs text-gray-700 outline-none focus:ring-2 focus:ring-blue-200 bg-white cursor-pointer"
        >
          <option value="전체">직무 전체</option>
          {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
        </select>

        <select
          value={filters.employmentType}
          onChange={(e) => set("employmentType", e.target.value)}
          className="px-3 py-1.5 rounded-full border border-gray-200 text-xs text-gray-700 outline-none focus:ring-2 focus:ring-blue-200 bg-white cursor-pointer"
        >
          <option value="전체">채용형태 전체</option>
          {EMPLOYMENT_TYPES.map((t) => <option key={t} value={t}>{t}</option>)}
        </select>

        {hasActiveFilter && (
          <button
            onClick={() => onChange({ search: "", category: "전체", employmentType: "전체" })}
            className="flex items-center gap-1 px-3 py-1.5 rounded-full bg-gray-100 text-xs text-gray-600 hover:bg-gray-200 transition-colors"
          >
            <X className="w-3 h-3" /> 초기화
          </button>
        )}
      </div>
    </div>
  );
}
