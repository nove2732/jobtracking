"use client";

import Link from "next/link";
import { differenceInDays, parseISO, format } from "date-fns";
import { MapPin, Calendar } from "lucide-react";
import { Job, STATUS_LABELS, STATUS_COLORS } from "@/lib/types";

function getDday(deadline: string | Date | null | undefined): string {
  if (!deadline) return "";
  const d = typeof deadline === "string" ? parseISO(deadline) : deadline;
  const diff = differenceInDays(d, new Date());
  if (diff < 0) return "마감";
  if (diff === 0) return "D-Day";
  return `D-${diff}`;
}

function getDdayColor(deadline: string | Date | null | undefined): string {
  if (!deadline) return "";
  const d = typeof deadline === "string" ? parseISO(deadline) : deadline;
  const diff = differenceInDays(d, new Date());
  if (diff < 0) return "text-gray-400";
  if (diff <= 3) return "text-red-500 font-semibold";
  if (diff <= 7) return "text-orange-500 font-semibold";
  return "text-blue-500 font-medium";
}

interface Props {
  job: Job;
}

export default function JobCard({ job }: Props) {
  const statusLabel = STATUS_LABELS[job.status as keyof typeof STATUS_LABELS] ?? job.status;
  const statusColor = STATUS_COLORS[job.status as keyof typeof STATUS_COLORS] ?? "bg-gray-100 text-gray-600";
  const dday = getDday(job.deadline);
  const ddayColor = getDdayColor(job.deadline);

  return (
    <Link href={`/dashboard/${job.id}`}>
      <div className="bg-white border border-gray-100 rounded-xl p-4 hover:shadow-md hover:border-gray-200 transition-all cursor-pointer flex flex-col gap-3 h-full">
        {/* Company + Category */}
        <div className="flex items-start justify-between gap-2">
          <div className="flex flex-col gap-0.5">
            <span className="text-xs text-gray-400 font-medium">{job.category ?? "기타"}</span>
            <span className="text-base font-bold text-gray-900 leading-tight">{job.companyName}</span>
          </div>
          <span className={`text-xs px-2 py-0.5 rounded-full whitespace-nowrap ${statusColor}`}>
            {statusLabel}
          </span>
        </div>

        {/* Position */}
        <p className="text-sm text-gray-700 font-medium leading-snug line-clamp-2">{job.position}</p>

        {/* Meta */}
        <div className="flex flex-col gap-1 mt-auto">
          {job.location && (
            <div className="flex items-center gap-1 text-xs text-gray-400">
              <MapPin className="w-3 h-3" />
              {job.location}
            </div>
          )}
          {job.deadline && (
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-1 text-xs text-gray-400">
                <Calendar className="w-3 h-3" />
                {format(
                  typeof job.deadline === "string" ? parseISO(job.deadline) : new Date(job.deadline),
                  "M월 d일"
                )}
                {"  마감"}
              </div>
              <span className={`text-xs ${ddayColor}`}>{dday}</span>
            </div>
          )}
          {!job.deadline && (
            <span className="text-xs text-gray-300">마감일 미설정</span>
          )}
        </div>
      </div>
    </Link>
  );
}
