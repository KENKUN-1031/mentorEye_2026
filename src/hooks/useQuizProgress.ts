"use client";
import { useEffect, useState } from "react";
import { addSolved, parseQuizProgress, STORAGE_KEY, type QuizProgress, type QuizStage } from "@/lib/quizProgress";
export function useQuizProgress(ids: string[]) {
  const [progress, setProgress] = useState<QuizProgress>({ solvedQuizzes: [], solvedMentorQuizzes: [] });
  const [ready, setReady] = useState(false);
  const [warning, setWarning] = useState("");
  useEffect(() => {
    function restore() {
      try { setProgress(parseQuizProgress(localStorage.getItem(STORAGE_KEY), ids)); setWarning(""); }
      catch { setWarning("履歴を読み込めませんでした。この画面では続けて遊べますが、保存されない場合があります。"); }
      setReady(true);
    }
    restore();
    const sync = (event: StorageEvent) => { if (event.key === STORAGE_KEY || event.key === null) restore(); };
    window.addEventListener("storage", sync);
    return () => window.removeEventListener("storage", sync);
  }, [ids]);
  function markSolved(id: string, stage: QuizStage = "silhouette") {
    let previous = progress;
    try {
      const saved = parseQuizProgress(localStorage.getItem(STORAGE_KEY), ids);
      previous = {
        solvedQuizzes: [...new Set([...previous.solvedQuizzes, ...saved.solvedQuizzes])],
        solvedMentorQuizzes: [...new Set([...previous.solvedMentorQuizzes, ...saved.solvedMentorQuizzes])],
      };
    } catch { /* 壊れた履歴は現在の正解で復旧する */ }
    const next = addSolved(previous, id, stage, ids);
    setProgress(next);
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(next)); setWarning(""); }
    catch { setWarning("履歴を保存できません。この画面では続けて遊べます。ブラウザの保存設定を確認してください。"); }
  }
  return { solved: progress.solvedQuizzes, mentorSolved: progress.solvedMentorQuizzes, ready, warning, markSolved };
}
