import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const category = searchParams.get("category");
  const employmentType = searchParams.get("employmentType");
  const status = searchParams.get("status");
  const search = searchParams.get("search");

  const where: Record<string, unknown> = {};
  if (category && category !== "전체") where.category = category;
  if (employmentType && employmentType !== "전체") where.employmentType = employmentType;
  if (status && status !== "전체") where.status = status;
  if (search) {
    where.OR = [
      { companyName: { contains: search, mode: "insensitive" } },
      { position: { contains: search, mode: "insensitive" } },
    ];
  }

  const jobs = await prisma.job.findMany({
    where,
    orderBy: { createdAt: "desc" },
  });

  return NextResponse.json(jobs);
}

export async function POST(req: NextRequest) {
  const body = await req.json();

  const job = await prisma.job.create({
    data: {
      url: body.url,
      companyName: body.companyName,
      position: body.position,
      deadline: body.deadline ? new Date(body.deadline) : null,
      location: body.location,
      employmentType: body.employmentType,
      category: body.category,
      overview: body.overview,
      responsibilities: body.responsibilities,
      requirements: body.requirements,
      preferred: body.preferred,
      process: body.process,
      others: body.others,
      status: "draft",
      notes: body.notes,
    },
  });

  return NextResponse.json(job, { status: 201 });
}
