export const STORAGE_KEY = "silhouette-quiz:v1";
export type QuizStage = "silhouette" | "mentor";
export type QuizProgress = { solvedQuizzes: string[]; solvedMentorQuizzes: string[] };

export function parseQuizProgress(raw: string | null, ids: readonly string[]): QuizProgress {
  if (raw === null) return { solvedQuizzes: [], solvedMentorQuizzes: [] };
  const data: unknown = JSON.parse(raw);
  if (!data || typeof data !== "object" || !("solvedQuizzes" in data) || !Array.isArray(data.solvedQuizzes) || !data.solvedQuizzes.every(id => typeof id === "string")) throw new Error("Invalid progress");
  const mentorIds = "solvedMentorQuizzes" in data ? data.solvedMentorQuizzes : [];
  if (!Array.isArray(mentorIds) || !mentorIds.every(id => typeof id === "string")) throw new Error("Invalid mentor progress");
  const solvedQuizzes = [...new Set(data.solvedQuizzes.filter(id => ids.includes(id)))];
  const solvedMentorQuizzes = [...new Set(mentorIds.filter(id => solvedQuizzes.includes(id)))];
  return { solvedQuizzes, solvedMentorQuizzes };
}

export function parseProgress(raw: string | null, ids: readonly string[]): string[] {
  return parseQuizProgress(raw, ids).solvedQuizzes;
}

export function addSolved(progress: QuizProgress, id: string, stage: QuizStage, ids: readonly string[]): QuizProgress {
  if (!ids.includes(id)) return progress;
  const solvedQuizzes = [...new Set([...progress.solvedQuizzes, id])];
  const solvedMentorQuizzes = stage === "mentor" ? [...new Set([...progress.solvedMentorQuizzes, id])] : progress.solvedMentorQuizzes;
  return { solvedQuizzes, solvedMentorQuizzes };
}
