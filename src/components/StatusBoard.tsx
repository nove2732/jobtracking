"use client";

import { useState } from "react";
import Link from "next/link";
import { differenceInDays, parseISO } from "date-fns";
import {
  DndContext,
  DragEndEvent,
  DragOverlay,
  DragStartEvent,
  PointerSensor,
  useSensor,
  useSensors,
  useDroppable,
  useDraggable,
} from "@dnd-kit/core";
import { Job, JobStatus, STATUS_COLORS } from "@/lib/types";

const VALID_STATUSES: JobStatus[] = [
  "draft", "submitted", "not_submitted", "doc_pass", "doc_fail", "final_pass", "final_fail",
];

function getDdayInfo(deadline: Job["deadline"]): { label: string; color: string } | null {
  if (!deadline) return null;
  const d = typeof deadline === "string" ? parseISO(deadline) : new Date(deadline);
  const diff = differenceInDays(d, new Date());
  const label = diff < 0 ? "마감" : diff === 0 ? "D-Day" : `D-${diff}`;
  const color = diff < 0 ? "text-gray-400" : diff <= 3 ? "text-red-500" : diff <= 7 ? "text-orange-500" : "text-blue-500";
  return { label, color };
}

function KanbanCard({ job, overlay = false }: { job: Job; overlay?: boolean }) {
  const { attributes, listeners, setNodeRef, transform, isDragging } = useDraggable({ id: job.id });
  const style = transform ? { transform: `translate(${transform.x}px, ${transform.y}px)` } : undefined;
  const dday = getDdayInfo(job.deadline);

  return (
    <div
      ref={setNodeRef}
      style={style}
      {...listeners}
      {...attributes}
      className={`bg-white border rounded-lg p-3 cursor-grab active:cursor-grabbing select-none transition-shadow ${
        isDragging
          ? "opacity-40 shadow-lg border-blue-300"
          : overlay
          ? "shadow-xl border-blue-300"
          : "border-gray-100 hover:shadow-sm"
      }`}
    >
      <p className="text-xs text-gray-400 mb-0.5">{job.category ?? "기타"}</p>
      <p className="text-sm font-semibold text-gray-900 leading-tight">{job.companyName}</p>
      <p className="text-xs text-gray-600 mt-0.5 line-clamp-1">{job.position}</p>
      <div className="flex items-center justify-between mt-2">
        {dday ? (
          <span className={`text-xs font-medium ${dday.color}`}>{dday.label}</span>
        ) : (
          <span />
        )}
        <Link
          href={`/dashboard/${job.id}`}
          onClick={(e) => e.stopPropagation()}
          className="text-xs text-gray-300 hover:text-blue-400 transition-colors"
        >
          보기
        </Link>
      </div>
    </div>
  );
}

function DroppableArea({
  status,
  jobs,
  label,
}: {
  status: JobStatus;
  jobs: Job[];
  label: string;
}) {
  const { setNodeRef, isOver } = useDroppable({ id: status });
  const filtered = jobs.filter((j) => j.status === status);

  return (
    <div
      ref={setNodeRef}
      className={`flex-1 rounded-lg min-h-[80px] p-2 transition-colors ${
        isOver ? "bg-blue-50 ring-1 ring-blue-300" : "bg-gray-50"
      }`}
    >
      <div className="flex items-center gap-1.5 mb-2">
        <span className={`w-1.5 h-1.5 rounded-full ${STATUS_COLORS[status].split(" ")[0]}`} />
        <span className="text-xs text-gray-500 font-medium">{label}</span>
        <span className="text-xs text-gray-400 ml-auto">{filtered.length}</span>
      </div>
      <div className="flex flex-col gap-2">
        {filtered.map((job) => (
          <KanbanCard key={job.id} job={job} />
        ))}
        {filtered.length === 0 && (
          <p className="text-xs text-gray-300 text-center py-3">드래그하여 이동</p>
        )}
      </div>
    </div>
  );
}

interface ColumnProps {
  title: string;
  count: number;
  children: React.ReactNode;
}

function Column({ title, count, children }: ColumnProps) {
  return (
    <div className="flex flex-col gap-2 min-w-[220px] w-full">
      <div className="flex items-center gap-2 mb-1">
        <span className="text-sm font-semibold text-gray-700">{title}</span>
        <span className="text-xs bg-gray-100 text-gray-500 px-1.5 py-0.5 rounded-full">{count}</span>
      </div>
      {children}
    </div>
  );
}

interface Props {
  jobs: Job[];
  onStatusChange: (id: string, status: JobStatus) => void;
}

export default function StatusBoard({ jobs, onStatusChange }: Props) {
  const [activeId, setActiveId] = useState<string | null>(null);
  const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 5 } }));

  const activeJob = jobs.find((j) => j.id === activeId) ?? null;

  function handleDragStart(e: DragStartEvent) {
    setActiveId(e.active.id as string);
  }

  function handleDragEnd(e: DragEndEvent) {
    setActiveId(null);
    const { over, active } = e;
    if (!over) return;
    const newStatus = over.id as JobStatus;
    if (!VALID_STATUSES.includes(newStatus)) return;
    const job = jobs.find((j) => j.id === active.id);
    if (job && job.status !== newStatus) {
      onStatusChange(job.id, newStatus);
    }
  }

  function count(...statuses: JobStatus[]) {
    return jobs.filter((j) => statuses.includes(j.status as JobStatus)).length;
  }

  return (
    <DndContext sensors={sensors} onDragStart={handleDragStart} onDragEnd={handleDragEnd}>
      <div className="flex gap-4 overflow-x-auto pb-4 items-start">
        <Column title="작성중" count={count("draft")}>
          <DroppableArea status="draft" jobs={jobs} label="작성중" />
        </Column>

        <Column title="지원여부" count={count("submitted", "not_submitted")}>
          <DroppableArea status="submitted" jobs={jobs} label="제출완료" />
          <DroppableArea status="not_submitted" jobs={jobs} label="미제출" />
        </Column>

        <Column title="서류전형" count={count("doc_pass", "doc_fail")}>
          <DroppableArea status="doc_pass" jobs={jobs} label="합격" />
          <DroppableArea status="doc_fail" jobs={jobs} label="불합격" />
        </Column>

        <Column title="최종결과" count={count("final_pass", "final_fail")}>
          <DroppableArea status="final_pass" jobs={jobs} label="합격" />
          <DroppableArea status="final_fail" jobs={jobs} label="불합격" />
        </Column>
      </div>

      <DragOverlay>
        {activeJob ? <KanbanCard job={activeJob} overlay /> : null}
      </DragOverlay>
    </DndContext>
  );
}
