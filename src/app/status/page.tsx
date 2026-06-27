"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Plus } from "lucide-react";
import Sidebar from "@/components/Sidebar";
import StatusBoard from "@/components/StatusBoard";
import { Job, JobStatus } from "@/lib/types";

export default function StatusPage() {
  const [jobs, setJobs] = useState<Job[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/jobs")
      .then((r) => r.json())
      .then(setJobs)
      .finally(() => setLoading(false));
  }, []);

  async function handleStatusChange(id: string, status: JobStatus) {
    setJobs((prev) => prev.map((j) => (j.id === id ? { ...j, status } : j)));
    await fetch(`/api/jobs/${id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...jobs.find((j) => j.id === id), status }),
    });
  }

  return (
    <div className="flex min-h-screen">
      <Sidebar />
      <main className="flex-1 p-8 overflow-auto">
        <div className="max-w-7xl mx-auto">
          <div className="flex items-center justify-between mb-8">
            <div>
              <h1 className="text-2xl font-bold text-gray-900">지원현황</h1>
              <p className="text-sm text-gray-400 mt-1">카드를 드래그해서 상태를 변경하세요</p>
            </div>
            <Link
              href="/"
              className="flex items-center gap-2 px-4 py-2 bg-blue-500 text-white text-sm font-medium rounded-full hover:bg-blue-600 transition-colors"
            >
              <Plus className="w-4 h-4" /> 공고 추가
            </Link>
          </div>

          {loading ? (
            <div className="flex justify-center py-20">
              <span className="w-6 h-6 border-2 border-blue-500 border-t-transparent rounded-full animate-spin" />
            </div>
          ) : jobs.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-20 text-center">
              <p className="text-gray-400 text-lg mb-2">아직 추가된 공고가 없어요</p>
              <Link href="/" className="mt-4 px-5 py-2.5 bg-blue-500 text-white text-sm rounded-full hover:bg-blue-600 transition-colors">
                공고 추가하기
              </Link>
            </div>
          ) : (
            <StatusBoard jobs={jobs} onStatusChange={handleStatusChange} />
          )}
        </div>
      </main>
    </div>
  );
}
