import { quizzes } from "@/data/quizzes.server";
import { normalizeAnswer } from "@/lib/normalizeAnswer";
// Prepare normalized answers once per function instance, not once per request.
const answersById = new Map(quizzes.map(quiz => [quiz.id, {
  silhouette: new Set(quiz.acceptedAnswers.map(normalizeAnswer)),
  mentor: new Set(quiz.mentorQuiz.acceptedAnswers.map(normalizeAnswer)),
}]));

export async function POST(request: Request) {
  const reply = (body: object, status = 200) => Response.json(body, { status, headers: { "Cache-Control": "no-store" } });
  if (!request.headers.get("content-type")?.includes("application/json")) return reply({ error: "JSONで送信してください。" }, 415);
  try {
    const raw = await request.text();
    if (raw.length > 4096) return reply({ error: "入力が長すぎます。" }, 413);
    const data = JSON.parse(raw);
    if (!data || typeof data.id !== "string" || !/^[a-z0-9]{4,32}$/.test(data.id) || typeof data.answer !== "string" || data.answer.length > 100 || !normalizeAnswer(data.answer)) return reply({ error: "入力内容を確認してください。" }, 400);
    if (data.stage !== undefined && data.stage !== "silhouette" && data.stage !== "mentor") return reply({ error: "問題の種類を確認してください。" }, 400);
    const answers = answersById.get(data.id);
    if (!answers) return reply({ error: "問題が見つかりません。" }, 404);
    const acceptedAnswers = data.stage === "mentor" ? answers.mentor : answers.silhouette;
    return reply({ correct: acceptedAnswers.has(normalizeAnswer(data.answer)) });
  } catch { return reply({ error: "入力内容を確認してください。" }, 400); }
}
