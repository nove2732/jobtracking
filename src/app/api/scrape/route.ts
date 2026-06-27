import { NextRequest, NextResponse } from "next/server";
import { extractJobData } from "@/lib/claude";

export async function POST(req: NextRequest) {
  const { url } = await req.json();

  if (!url || typeof url !== "string") {
    return NextResponse.json({ error: "URL이 필요합니다." }, { status: 400 });
  }

  try {
    const jinaUrl = `https://r.jina.ai/${url}`;
    const res = await fetch(jinaUrl, {
      headers: { Accept: "text/plain" },
      next: { revalidate: 0 },
    });

    if (!res.ok) throw new Error("페이지를 가져올 수 없습니다.");

    const content = await res.text();
    const data = await extractJobData(content, url);

    return NextResponse.json(data);
  } catch (err) {
    console.error(err);
    return NextResponse.json(
      { error: "공고 내용을 가져오는 데 실패했습니다. 수동으로 입력해 주세요." },
      { status: 500 }
    );
  }
}
