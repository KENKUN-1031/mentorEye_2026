import { quizzes } from "@/data/quizzes.server";
import { normalizeAnswer } from "@/lib/normalizeAnswer";
export async function POST(request: Request) {
  const reply = (body: object, status = 200) => Response.json(body, { status, headers: { "Cache-Control": "no-store" } });
  if (!request.headers.get("content-type")?.includes("application/json")) return reply({ error: "JSONで送信してください。" }, 415);
  try {
    const raw = await request.text();
    if (raw.length > 4096) return reply({ error: "入力が長すぎます。" }, 413);
    const data = JSON.parse(raw);
    if (!data || typeof data.id !== "string" || !/^[a-z0-9]{4,32}$/.test(data.id) || typeof data.answer !== "string" || data.answer.length > 100 || !normalizeAnswer(data.answer)) return reply({ error: "入力内容を確認してください。" }, 400);
    if (data.stage !== undefined && data.stage !== "silhouette" && data.stage !== "mentor") return reply({ error: "問題の種類を確認してください。" }, 400);
    const quiz = quizzes.find(q => q.id === data.id);
    if (!quiz) return reply({ error: "問題が見つかりません。" }, 404);
    const acceptedAnswers = data.stage === "mentor" ? quiz.mentorQuiz.acceptedAnswers : quiz.acceptedAnswers;
    return reply({ correct: acceptedAnswers.some(a => normalizeAnswer(a) === normalizeAnswer(data.answer)) });
  } catch { return reply({ error: "入力内容を確認してください。" }, 400); }
}
