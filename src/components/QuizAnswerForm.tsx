"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import type { QuizStage } from "@/lib/quizProgress";
import styles from "./QuizAnswerForm.module.css";

const connectionError = "通信できませんでした。接続を確認して、もう一度「回答する！」を押してください。";

type Props = { id: string; stage: QuizStage; question: string; onCorrect: () => void };

export default function QuizAnswerForm({ id, stage, question, onCorrect }: Props) {
  const [answer, setAnswer] = useState("");
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState<"wrong" | "error" | null>(null);
  const lock = useRef(false);
  const heading = useRef<HTMLHeadingElement>(null);
  const mentor = stage === "mentor";
  const inputId = mentor ? "mentor-quiz-answer" : "mentor-name";

  useEffect(() => {
    if (stage === "mentor") heading.current?.focus({ preventScroll: true });
  }, [stage]);

  async function submit(event: FormEvent) {
    event.preventDefault();
    if (lock.current || !answer.trim()) return;
    lock.current = true; setBusy(true); setResult(null);
    try {
      const response = await fetch("/api/quiz/answer", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, stage, answer }),
        signal: AbortSignal.timeout(12000),
      });
      if (!response.ok) throw new Error();
      const data = await response.json();
      if (typeof data.correct !== "boolean") throw new Error();
      if (data.correct) onCorrect(); else setResult("wrong");
    } catch { setResult("error"); }
    finally { lock.current = false; setBusy(false); }
  }

  return <form onSubmit={submit} aria-labelledby={`${inputId}-question`}>
    <h2 ref={heading} id={`${inputId}-question`} className="question" tabIndex={-1}>{question}</h2>
    <label htmlFor={inputId}>{mentor ? "クイズの答え" : "メンター名"}</label>
    <input
      className={styles.input} id={inputId} name="answer" value={answer}
      onChange={event => { setAnswer(event.target.value); setResult(null); }}
      placeholder={mentor ? "答えを入力" : "メンター名を入力"}
      maxLength={100} autoComplete="off" autoCapitalize="none" spellCheck={false}
      enterKeyHint="send" disabled={busy} required
      aria-describedby={result ? `${inputId}-result` : undefined}
      aria-invalid={result === "wrong"}
    />
    <button className="answer-button" disabled={busy || !answer.trim()}>
      {busy ? "判定中…" : "回答する！"}<span aria-hidden="true">↗</span>
    </button>
    <div id={`${inputId}-result`} className={`result ${styles.feedback}`} aria-live="polite" aria-atomic="true">
      <p className={styles.reserve} aria-hidden="true">{connectionError}</p>
      {result === "wrong" && <p>{mentor ? "おしい！もう一度考えてみよう。" : "おしい！もう一度、目をよく見てみよう。"}<br/>何度でも挑戦できるよ。</p>}
      {result === "error" && <p role="alert">{connectionError}</p>}
    </div>
  </form>;
}
