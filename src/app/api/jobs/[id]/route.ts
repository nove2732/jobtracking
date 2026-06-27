import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";

export async function GET(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const job = await prisma.job.findUnique({ where: { id } });
  if (!job) return NextResponse.json({ error: "Not found" }, { status: 404 });
  return NextResponse.json(job);
}

export async function PUT(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const body = await req.json();

  const job = await prisma.job.update({
    where: { id },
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
      status: body.status,
      notes: body.notes,
    },
  });

  return NextResponse.json(job);
}

export async function DELETE(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  await prisma.job.delete({ where: { id } });
  return NextResponse.json({ success: true });
}
