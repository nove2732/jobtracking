"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Sparkles, PenLine, Search } from "lucide-react";
import JobConfirmModal from "@/components/JobConfirmModal";
import { ScrapedJobData } from "@/lib/types";

export default function HomePage() {
  const router = useRouter();
  const [url, setUrl] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [scraped, setScraped] = useState<ScrapedJobData | null>(null);
  const [showManual, setShowManual] = useState(false);
  const [scrapedUrl, setScrapedUrl] = useState("");

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!url.trim()) return;

    setLoading(true);
    setError("");

    try {
      const res = await fetch("/api/scrape", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ url: url.trim() }),
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data.error || "공고를 불러오지 못했습니다.");
        setShowManual(true);
        return;
      }

      setScrapedUrl(url.trim());
      setScraped(data);
    } catch {
      setError("네트워크 오류가 발생했습니다.");
      setShowManual(true);
    } finally {
      setLoading(false);
    }
  }

  async function handleSave(data: ScrapedJobData) {
    const res = await fetch("/api/jobs", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...data, url: scrapedUrl }),
    });
    const job = await res.json();
    router.push(`/dashboard/${job.id}`);
  }

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-gradient-to-b from-blue-50/60 to-white px-4">
      <div className="w-full max-w-2xl flex flex-col items-center gap-8">
        <div className="flex flex-col items-center gap-3 text-center">
          <h1 className="text-3xl font-bold text-gray-900 flex items-center gap-2">
            <Sparkles className="w-7 h-7 text-blue-500" />
            오늘은 어떤{" "}
            <span className="text-blue-500">공고</span>를 추가할까요?
          </h1>
          <p className="text-gray-500 text-sm">채용공고 링크를 붙여넣으면 AI가 자동으로 내용을 채워드려요</p>
        </div>

        <form onSubmit={handleSubmit} className="w-full">
          <div className="relative bg-white rounded-2xl shadow-sm border border-gray-200 p-4 flex items-start gap-3">
            <textarea
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              placeholder="https:// 공고 링크를 입력하세요"
              rows={2}
              className="flex-1 resize-none text-gray-800 placeholder-gray-400 text-base outline-none bg-transparent"
              onKeyDown={(e) => {
                if (e.key === "Enter" && !e.shiftKey) {
                  e.preventDefault();
                  handleSubmit(e as unknown as React.FormEvent);
                }
              }}
            />
            <button
              type="submit"
              disabled={loading || !url.trim()}
              className="w-10 h-10 rounded-full bg-blue-500 flex items-center justify-center text-white hover:bg-blue-600 disabled:opacity-40 disabled:cursor-not-allowed transition-colors flex-shrink-0 mt-1"
            >
              {loading ? (
                <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
              ) : (
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 10l7-7m0 0l7 7m-7-7v18" />
                </svg>
              )}
            </button>
          </div>
          {error && <p className="mt-2 text-sm text-red-500 text-center">{error}</p>}
        </form>

        <div className="flex items-center gap-3">
          <button
            onClick={() => { setShowManual(true); setScraped(null); }}
            className="flex items-center gap-2 px-4 py-2 rounded-full border border-gray-200 text-sm text-gray-600 hover:bg-gray-50 transition-colors"
          >
            <PenLine className="w-4 h-4" />
            링크 없이 시작하기
          </button>
          <button
            onClick={() => router.push("/dashboard")}
            className="flex items-center gap-2 px-4 py-2 rounded-full border border-gray-200 text-sm text-gray-600 hover:bg-gray-50 transition-colors"
          >
            <Search className="w-4 h-4" />
            저장된 공고 보기
          </button>
        </div>
      </div>

      {(scraped || showManual) && (
        <JobConfirmModal
          initialData={scraped ?? undefined}
          url={scrapedUrl}
          onSave={handleSave}
          onClose={() => { setScraped(null); setShowManual(false); setScrapedUrl(""); setUrl(""); }}
        />
      )}
    </div>
  );
}
