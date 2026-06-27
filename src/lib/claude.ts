import Anthropic from "@anthropic-ai/sdk";
import { ScrapedJobData } from "./types";

const client = new Anthropic();

export async function extractJobData(content: string, url: string): Promise<ScrapedJobData> {
  const message = await client.messages.create({
    model: "claude-haiku-4-5-20251001",
    max_tokens: 2048,
    messages: [
      {
        role: "user",
        content: `다음은 채용공고 페이지의 내용입니다. 구조화된 JSON 형식으로 정보를 추출해주세요.

URL: ${url}

내용:
${content.slice(0, 8000)}

다음 JSON 형식으로만 응답해주세요 (다른 텍스트 없이):
{
  "companyName": "기업명",
  "position": "지원 포지션",
  "deadline": "마감일 (YYYY-MM-DD 형식, 없으면 null, '채용시 마감'이면 null)",
  "location": "근무지 (없으면 null)",
  "employmentType": "인턴|정규직|계약직|파트타임|부트캠프 중 하나 (판단 불가시 null)",
  "category": "마케팅|경영/운영|개발|기획|디자인|기타 중 하나",
  "overview": "직무 개요 (없으면 null)",
  "responsibilities": "담당 업무 내용 (없으면 null)",
  "requirements": "자격 요건 내용 (없으면 null)",
  "preferred": "우대 사항 내용 (없으면 null)",
  "process": "채용 절차 내용 (없으면 null)",
  "others": "기타 정보 (없으면 null)"
}`,
      },
    ],
  });

  const text = message.content[0].type === "text" ? message.content[0].text : "";

  const jsonMatch = text.match(/\{[\s\S]*\}/);
  if (!jsonMatch) throw new Error("JSON을 파싱할 수 없습니다.");

  return JSON.parse(jsonMatch[0]) as ScrapedJobData;
}
