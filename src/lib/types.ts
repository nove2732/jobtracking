export type JobStatus =
  | "draft"
  | "submitted"
  | "not_submitted"
  | "doc_pass"
  | "doc_fail"
  | "final_pass"
  | "final_fail";

export type JobCategory =
  | "마케팅"
  | "경영/운영"
  | "개발"
  | "기획"
  | "디자인"
  | "기타";

export type EmploymentType = "인턴" | "정규직" | "계약직" | "파트타임" | "부트캠프";

export interface Job {
  id: string;
  url?: string | null;
  companyName: string;
  position: string;
  deadline?: Date | string | null;
  location?: string | null;
  employmentType?: EmploymentType | string | null;
  category?: JobCategory | string | null;
  overview?: string | null;
  responsibilities?: string | null;
  requirements?: string | null;
  preferred?: string | null;
  process?: string | null;
  others?: string | null;
  status: JobStatus;
  notes?: string | null;
  createdAt: Date | string;
  updatedAt: Date | string;
}

export interface ScrapedJobData {
  companyName: string;
  position: string;
  deadline?: string | null;
  location?: string | null;
  employmentType?: string | null;
  category?: string | null;
  overview?: string | null;
  responsibilities?: string | null;
  requirements?: string | null;
  preferred?: string | null;
  process?: string | null;
  others?: string | null;
}

export const STATUS_LABELS: Record<JobStatus, string> = {
  draft: "작성중",
  submitted: "제출완료",
  not_submitted: "미제출",
  doc_pass: "서류합격",
  doc_fail: "서류불합격",
  final_pass: "최종합격",
  final_fail: "최종불합격",
};

export const STATUS_COLORS: Record<JobStatus, string> = {
  draft: "bg-gray-100 text-gray-600",
  submitted: "bg-blue-100 text-blue-700",
  not_submitted: "bg-orange-100 text-orange-700",
  doc_pass: "bg-green-100 text-green-700",
  doc_fail: "bg-red-100 text-red-700",
  final_pass: "bg-emerald-100 text-emerald-700",
  final_fail: "bg-red-200 text-red-800",
};

export const CATEGORIES: JobCategory[] = [
  "마케팅",
  "경영/운영",
  "개발",
  "기획",
  "디자인",
  "기타",
];

export const EMPLOYMENT_TYPES: EmploymentType[] = [
  "인턴",
  "정규직",
  "계약직",
  "파트타임",
  "부트캠프",
];
