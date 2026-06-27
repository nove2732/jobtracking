"use client";

import { useState } from "react";
import { X, RotateCcw } from "lucide-react";
import { ScrapedJobData, CATEGORIES, EMPLOYMENT_TYPES } from "@/lib/types";

interface Props {
  initialData?: ScrapedJobData;
  url?: string;
  onSave: (data: ScrapedJobData) => Promise<void>;
  onClose: () => void;
}

const SECTIONS = [
  { key: "overview", label: "직무 개요" },
  { key: "responsibilities", label: "담당 업무" },
  { key: "requirements", label: "자격 요건" },
  { key: "preferred", label: "우대 사항" },
  { key: "process", label: "채용 절차" },
  { key: "others", label: "기타" },
] as const;

const empty: ScrapedJobData = {
  companyName: "",
  position: "",
  deadline: null,
  location: null,
  employmentType: null,
  category: null,
  overview: null,
  responsibilities: null,
  requirements: null,
  preferred: null,
  process: null,
  others: null,
};

export default function JobConfirmModal({ initialData, url, onSave, onClose }: Props) {
  const [form, setForm] = useState<ScrapedJobData>(initialData ?? empty);
  const [saving, setSaving] = useState(false);

  function set<K extends keyof ScrapedJobData>(key: K, value: ScrapedJobData[K]) {
    setForm((prev) => ({ ...prev, [key]: value }));
  }

  async function handleSave() {
    if (!form.companyName.trim() || !form.position.trim()) return;
    setSaving(true);
    try {
      await onSave({ ...form, ...(url ? {} : {}) });
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-lg max-h-[90vh] flex flex-col">
        {/* Header */}
        <div className="flex items-start justify-between p-6 pb-4 border-b border-gray-100">
          <div>
            <h2 className="text-lg font-bold text-gray-900">공고 내용 확인하기</h2>
            <p className="text-sm text-gray-500 mt-0.5">불러온 내용이 맞는지 확인해주세요.</p>
          </div>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600 transition-colors">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="overflow-y-auto flex-1 p-6 flex flex-col gap-4">
          {/* 기업명 */}
          <div>
            <label className="text-sm font-medium text-gray-700 mb-1 block">
              기업명 <span className="text-red-500">*</span>
            </label>
            <input
              value={form.companyName}
              onChange={(e) => set("companyName", e.target.value)}
              placeholder="예) 카카오"
              className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm text-gray-800 outline-none focus:ring-2 focus:ring-blue-200 focus:border-blue-400"
            />
          </div>

          {/* 지원 포지션 */}
          <div>
            <label className="text-sm font-medium text-gray-700 mb-1 block">
              지원 포지션 <span className="text-red-500">*</span>
            </label>
            <input
              value={form.position}
              onChange={(e) => set("position", e.target.value)}
              placeholder="예) 서비스 기획 인턴"
              className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm text-gray-800 outline-none focus:ring-2 focus:ring-blue-200 focus:border-blue-400"
            />
          </div>

          {/* 마감일 + 위치 */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-sm font-medium text-gray-700 mb-1 block">마감일</label>
              <input
                type="date"
                value={form.deadline ?? ""}
                onChange={(e) => set("deadline", e.target.value || null)}
                className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm text-gray-800 outline-none focus:ring-2 focus:ring-blue-200 focus:border-blue-400"
              />
            </div>
            <div>
              <label className="text-sm font-medium text-gray-700 mb-1 block">근무지</label>
              <input
                value={form.location ?? ""}
                onChange={(e) => set("location", e.target.value || null)}
                placeholder="예) 서울"
                className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm text-gray-800 outline-none focus:ring-2 focus:ring-blue-200 focus:border-blue-400"
              />
            </div>
          </div>

          {/* 카테고리 + 채용형태 */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-sm font-medium text-gray-700 mb-1 block">카테고리</label>
              <select
                value={form.category ?? ""}
                onChange={(e) => set("category", e.target.value || null)}
                className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm text-gray-800 outline-none focus:ring-2 focus:ring-blue-200 focus:border-blue-400 bg-white"
              >
                <option value="">선택</option>
                {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
              </select>
            </div>
            <div>
              <label className="text-sm font-medium text-gray-700 mb-1 block">채용형태</label>
              <select
                value={form.employmentType ?? ""}
                onChange={(e) => set("employmentType", e.target.value || null)}
                className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm text-gray-800 outline-none focus:ring-2 focus:ring-blue-200 focus:border-blue-400 bg-white"
              >
                <option value="">선택</option>
                {EMPLOYMENT_TYPES.map((t) => <option key={t} value={t}>{t}</option>)}
              </select>
            </div>
          </div>

          {/* 공고 내용 섹션 */}
          <div className="border-t border-gray-100 pt-4">
            <div className="flex items-center justify-between mb-3">
              <label className="text-sm font-medium text-gray-700">공고 내용</label>
              <button
                onClick={() => setForm(initialData ?? empty)}
                className="flex items-center gap-1 text-xs text-gray-400 hover:text-gray-600 transition-colors"
              >
                <RotateCcw className="w-3 h-3" /> 초기화
              </button>
            </div>
            <div className="flex flex-col gap-3">
              {SECTIONS.map(({ key, label }) => (
                <div key={key} className="border border-gray-100 rounded-lg p-3">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-xs font-semibold text-gray-600">{label}</span>
                    <button
                      onClick={() => set(key, null)}
                      className="text-gray-300 hover:text-gray-500"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </div>
                  <textarea
                    value={form[key] ?? ""}
                    onChange={(e) => set(key, e.target.value || null)}
                    rows={3}
                    placeholder={`${label}을 입력하세요`}
                    className="w-full text-sm text-gray-700 placeholder-gray-300 outline-none resize-none"
                  />
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between p-6 pt-4 border-t border-gray-100">
          <button onClick={onClose} className="text-sm text-gray-500 hover:text-gray-700 transition-colors">
            이전으로
          </button>
          <button
            onClick={handleSave}
            disabled={saving || !form.companyName.trim() || !form.position.trim()}
            className="flex items-center gap-2 px-5 py-2.5 bg-blue-500 text-white text-sm font-medium rounded-full hover:bg-blue-600 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
          >
            {saving ? (
              <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
            ) : (
              <span>✦</span>
            )}
            시작하기
          </button>
        </div>
      </div>
    </div>
  );
}
