"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { format, parseISO, differenceInDays } from "date-fns";
import { ArrowLeft, ExternalLink, Trash2, Calendar, MapPin, Briefcase, Tag } from "lucide-react";
import Sidebar from "@/components/Sidebar";
import { Job, JobStatus, STATUS_LABELS, STATUS_COLORS } from "@/lib/types";

const CONTENT_SECTIONS = [
  { key: "overview", label: "직무 개요" },
  { key: "responsibilities", label: "담당 업무" },
  { key: "requirements", label: "자격 요건" },
  { key: "preferred", label: "우대 사항" },
  { key: "process", label: "채용 절차" },
  { key: "others", label: "기타" },
] as const;

const STATUS_FLOW: { value: JobStatus; label: string }[] = [
  { value: "draft", label: "작성중" },
  { value: "submitted", label: "제출완료" },
  { value: "not_submitted", label: "미제출" },
  { value: "doc_pass", label: "서류합격" },
  { value: "doc_fail", label: "서류불합격" },
  { value: "final_pass", label: "최종합격" },
  { value: "final_fail", label: "최종불합격" },
];

export default function JobDetailPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const [job, setJob] = useState<Job | null>(null);
  const [loading, setLoading] = useState(true);
  const [statusUpdating, setStatusUpdating] = useState(false);

  useEffect(() => {
    fetch(`/api/jobs/${id}`)
      .then((r) => r.json())
      .then(setJob)
      .finally(() => setLoading(false));
  }, [id]);

  async function updateStatus(status: JobStatus) {
    if (!job) return;
    setStatusUpdating(true);
    const res = await fetch(`/api/jobs/${id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...job, status }),
    });
    const updated = await res.json();
    setJob(updated);
    setStatusUpdating(false);
  }

  async function deleteJob() {
    if (!confirm("이 공고를 삭제하시겠습니까?")) return;
    await fetch(`/api/jobs/${id}`, { method: "DELETE" });
    router.push("/dashboard");
  }

  if (loading) {
    return (
      <div className="flex min-h-screen">
        <Sidebar />
        <main className="flex-1 flex items-center justify-center">
          <span className="w-6 h-6 border-2 border-blue-500 border-t-transparent rounded-full animate-spin" />
        </main>
      </div>
    );
  }

  if (!job) {
    return (
      <div className="flex min-h-screen">
        <Sidebar />
        <main className="flex-1 flex items-center justify-center">
          <p className="text-gray-400">공고를 찾을 수 없습니다.</p>
        </main>
      </div>
    );
  }

  const deadline = job.deadline
    ? typeof job.deadline === "string" ? parseISO(job.deadline) : new Date(job.deadline)
    : null;

  const dday = deadline ? differenceInDays(deadline, new Date()) : null;
  const ddayLabel = dday === null ? null : dday < 0 ? "마감" : dday === 0 ? "D-Day" : `D-${dday}`;
  const ddayColor = dday === null ? "" : dday < 0 ? "text-gray-400" : dday <= 3 ? "text-red-500" : dday <= 7 ? "text-orange-500" : "text-blue-500";

  return (
    <div className="flex min-h-screen">
      <Sidebar />
      <main className="flex-1 overflow-auto">
        <div className="max-w-3xl mx-auto px-6 py-8">
          {/* Back */}
          <Link href="/dashboard" className="flex items-center gap-1.5 text-sm text-gray-500 hover:text-gray-800 transition-colors mb-6">
            <ArrowLeft className="w-4 h-4" /> 목록으로
          </Link>

          {/* Header */}
          <div className="flex items-start justify-between gap-4 mb-6">
            <div>
              <p className="text-sm text-blue-500 font-medium mb-1">{job.category ?? "기타"}</p>
              <h1 className="text-2xl font-bold text-gray-900">{job.companyName}</h1>
              <p className="text-lg text-gray-700 mt-1">{job.position}</p>
            </div>
            <div className="flex items-center gap-2">
              {job.url && (
                <a href={job.url} target="_blank" rel="noopener noreferrer" className="p-2 text-gray-400 hover:text-blue-500 transition-colors">
                  <ExternalLink className="w-4 h-4" />
                </a>
              )}
              <button onClick={deleteJob} className="p-2 text-gray-400 hover:text-red-500 transition-colors">
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Meta badges */}
          <div className="flex flex-wrap gap-2 mb-6">
            {deadline && (
              <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-gray-50 border border-gray-100 text-sm text-gray-600">
                <Calendar className="w-3.5 h-3.5" />
                {format(deadline, "yyyy년 M월 d일")} 마감
                {ddayLabel && <span className={`font-semibold ${ddayColor}`}>{ddayLabel}</span>}
              </div>
            )}
            {job.location && (
              <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-gray-50 border border-gray-100 text-sm text-gray-600">
                <MapPin className="w-3.5 h-3.5" /> {job.location}
              </div>
            )}
            {job.employmentType && (
              <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-gray-50 border border-gray-100 text-sm text-gray-600">
                <Briefcase className="w-3.5 h-3.5" /> {job.employmentType}
              </div>
            )}
            {job.category && (
              <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-gray-50 border border-gray-100 text-sm text-gray-600">
                <Tag className="w-3.5 h-3.5" /> {job.category}
              </div>
            )}
          </div>

          {/* Status */}
          <div className="bg-white border border-gray-100 rounded-xl p-4 mb-6">
            <h2 className="text-sm font-semibold text-gray-700 mb-3">지원 상태</h2>
            <div className="flex flex-wrap gap-2">
              {STATUS_FLOW.map(({ value, label }) => (
                <button
                  key={value}
                  onClick={() => updateStatus(value)}
                  disabled={statusUpdating}
                  className={`px-3 py-1.5 rounded-full text-xs font-medium transition-all ${
                    job.status === value
                      ? STATUS_COLORS[value]
                      : "bg-gray-50 text-gray-400 hover:bg-gray-100"
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>

          {/* Content sections */}
          <div className="flex flex-col gap-4">
            {CONTENT_SECTIONS.map(({ key, label }) => {
              const content = job[key as keyof Job] as string | null | undefined;
              if (!content) return null;
              return (
                <div key={key} className="bg-white border border-gray-100 rounded-xl p-5">
                  <h2 className="text-sm font-bold text-gray-800 mb-3">{label}</h2>
                  <p className="text-sm text-gray-600 whitespace-pre-line leading-relaxed">{content}</p>
                </div>
              );
            })}
          </div>

          {!CONTENT_SECTIONS.some(({ key }) => job[key as keyof Job]) && (
            <div className="text-center py-12 text-gray-300">
              <p>공고 내용이 없습니다.</p>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
