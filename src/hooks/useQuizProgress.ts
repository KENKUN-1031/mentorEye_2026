"use client";
import { useEffect, useState } from "react";
import { parseProgress, STORAGE_KEY } from "@/lib/quizProgress";
export function useQuizProgress(ids: string[]) {
  const [solved, setSolved] = useState<string[]>([]);
  const [ready, setReady] = useState(false);
  const [warning, setWarning] = useState("");
  useEffect(() => {
    function restore() {
      try { setSolved(parseProgress(localStorage.getItem(STORAGE_KEY), ids)); }
      catch { setWarning("履歴を読み込めませんでした。この画面では続けて遊べますが、保存されない場合があります。"); }
      setReady(true);
    }
    restore();
    const sync = (event: StorageEvent) => { if (event.key === STORAGE_KEY || event.key === null) restore(); };
    window.addEventListener("storage", sync);
    return () => window.removeEventListener("storage", sync);
  }, [ids]);
  function markSolved(id: string) {
    let previous = solved;
    try { previous = [...previous, ...parseProgress(localStorage.getItem(STORAGE_KEY), ids)]; } catch { /* 壊れた履歴は現在の正解で復旧する */ }
    const next = [...new Set([...previous, id])].filter(item => ids.includes(item));
    setSolved(next);
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify({ solvedQuizzes: next })); setWarning(""); }
    catch { setWarning("履歴を保存できません。この画面では続けて遊べます。ブラウザの保存設定を確認してください。"); }
  }
  return { solved, ready, warning, markSolved };
}
