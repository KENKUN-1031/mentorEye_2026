/** Only navigate to known quizzes on this service, never to a scanned URL directly. */
export function getQuizQrPath(value: string, origin: string, ids: readonly string[]): string | null {
  try {
    const url = new URL(value.trim(), origin);
    if (url.origin !== origin || url.username || url.password) return null;
    const match = /^\/quiz\/([a-zA-Z0-9_-]+)\/?$/.exec(url.pathname);
    return match && ids.includes(match[1]) ? `/quiz/${match[1]}` : null;
  } catch {
    return null;
  }
}
