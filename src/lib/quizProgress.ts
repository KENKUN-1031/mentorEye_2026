export const STORAGE_KEY = "silhouette-quiz:v1";
export function parseProgress(raw: string | null, ids: readonly string[]): string[] {
  if (raw === null) return [];
  const data: unknown = JSON.parse(raw);
  if (!data || typeof data !== "object" || !("solvedQuizzes" in data) || !Array.isArray(data.solvedQuizzes) || !data.solvedQuizzes.every(id => typeof id === "string")) throw new Error("Invalid progress");
  return [...new Set(data.solvedQuizzes.filter(id => ids.includes(id)))];
}
