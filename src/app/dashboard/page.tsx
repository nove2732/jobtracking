"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Plus } from "lucide-react";
import Sidebar from "@/components/Sidebar";
import FilterBar from "@/components/FilterBar";
import JobCard from "@/components/JobCard";
import { Job } from "@/lib/types";

export default function DashboardPage() {
  const [jobs, setJobs] = useState<Job[]>([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({
    search: "",
    category: "전체",
    employmentType: "전체",
  });

  useEffect(() => {
    const params = new URLSearchParams();
    if (filters.search) params.set("search", filters.search);
    if (filters.category !== "전체") params.set("category", filters.category);
    if (filters.employmentType !== "전체") params.set("employmentType", filters.employmentType);

    setLoading(true);
    fetch(`/api/jobs?${params}`)
      .then((r) => r.json())
      .then(setJobs)
      .finally(() => setLoading(false));
  }, [filters]);

  return (
    <div className="flex min-h-screen">
      <Sidebar />
      <main className="flex-1 p-8 overflow-auto">
        <div className="max-w-6xl mx-auto">
          <div className="flex items-center justify-between mb-6">
            <h1 className="text-2xl font-bold text-gray-900">채용공고</h1>
            <Link
              href="/"
              className="flex items-center gap-2 px-4 py-2 bg-blue-500 text-white text-sm font-medium rounded-full hover:bg-blue-600 transition-colors"
            >
              <Plus className="w-4 h-4" /> 공고 추가
            </Link>
          </div>

          <div className="mb-6">
            <FilterBar filters={filters} onChange={setFilters} />
          </div>

          {loading ? (
            <div className="flex justify-center py-20">
              <span className="w-6 h-6 border-2 border-blue-500 border-t-transparent rounded-full animate-spin" />
            </div>
          ) : jobs.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-20 text-center">
              <p className="text-gray-400 text-lg mb-2">아직 저장된 공고가 없어요</p>
              <p className="text-gray-300 text-sm mb-6">홈에서 채용공고 링크를 추가해보세요</p>
              <Link
                href="/"
                className="px-5 py-2.5 bg-blue-500 text-white text-sm rounded-full hover:bg-blue-600 transition-colors"
              >
                공고 추가하기
              </Link>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
              {jobs.map((job) => (
                <JobCard key={job.id} job={job} />
              ))}
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
