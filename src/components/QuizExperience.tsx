"use client";
import Link from "next/link";
import QuizSilhouette from "@/components/QuizSilhouette";
import { useRef, useState, type FormEvent } from "react";
import { useScreenViewport } from "@/hooks/useScreenViewport";
import { useQuizProgress } from "@/hooks/useQuizProgress";
type Props = { ids: string[]; quiz?: { id: string; imagePath: string } };
export default function QuizExperience({ ids, quiz }: Props) {
  const screenRef = useScreenViewport();
  const { solved, ready, warning, markSolved } = useQuizProgress(ids);
  const [answer, setAnswer] = useState("");
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState<"wrong" | "error" | null>(null);
  const lock = useRef(false);
  const complete = ready && ids.length > 0 && ids.every(id => solved.includes(id));
  const correct = quiz && solved.includes(quiz.id);
  async function submit(event: FormEvent) {
    event.preventDefault();
    if (!quiz || lock.current || !answer.trim() || !ready) return;
    lock.current = true; setBusy(true); setResult(null);
    try {
      const response = await fetch("/api/quiz/answer", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ id: quiz.id, answer }), signal: AbortSignal.timeout(12000) });
      if (!response.ok) throw new Error();
      const data = await response.json();
      if (typeof data.correct !== "boolean") throw new Error();
      if (data.correct) markSolved(quiz.id); else setResult("wrong");
    } catch { setResult("error"); }
    finally { lock.current = false; setBusy(false); }
  }
  return <div ref={screenRef} className={`site-shell screen-shell ${quiz ? "question-screen" : "welcome-screen"}`}>
    <main className="quiz-sheet">
      <div className="eyebrow">LOOK AT THE EYES. FIND THE MENTOR.</div>
      <h1 className="title"><span>シルエット</span><span>クイズ<span className="pink">！</span></span></h1>
      <div className="progress" aria-live="polite"><span>あなたの正解数</span><strong>{ready ? solved.length : "–"}<small> / {ids.length}</small></strong><div className="progress-dots" aria-hidden="true">{ids.map((id, i) => <i key={id} className={ready && i < solved.length ? "filled" : ""}>★</i>)}</div></div>
      {complete && !quiz && <section className="celebrate" role="status"><span>★ ALL CLEAR ★</span><h2>全問クリア！</h2><p>すべてのメンターを見つけたね。<br/>挑戦してくれてありがとう！</p></section>}
      {quiz ? <>
        <div className="question-meta"><span>MISSION {String(ids.indexOf(quiz.id) + 1).padStart(2, "0")}</span><span>目が、ヒントだ。</span></div>
        <QuizSilhouette imagePath={quiz.imagePath}/>
        <p className="demo-note">練習用のダミー問題です</p>
        <h2 className="question">このメンターは誰だ！？</h2>
        {!ready ? <p role="status">履歴を読み込み中…</p> : correct ? <section className="success" role="status"><span>{complete ? "★ 全問クリア！ ★" : "★ 正解！ ★"}</span><p>{complete ? "すべてのメンターを見つけたね！挑戦してくれてありがとう！" : "この問題は正解済み！会場で次のQRコードを探そう。"}</p></section> : <form onSubmit={submit}>
          <label htmlFor="mentor-name">メンター名</label><input id="mentor-name" name="answer" value={answer} onChange={e => setAnswer(e.target.value)} placeholder="メンター名を入力" maxLength={100} autoComplete="off" autoCapitalize="none" spellCheck={false} enterKeyHint="send" disabled={busy} required/>
          <button className="answer-button" disabled={busy || !answer.trim()}>{busy ? "判定中…" : "回答する！"}<span aria-hidden="true">↗</span></button>
          <div className="result" aria-live="polite">{result === "wrong" && <p>おしい！もう一度、目をよく見てみよう。<br/>何度でも挑戦できるよ。</p>}{result === "error" && <p role="alert">通信できませんでした。接続を確認して、もう一度「回答する！」を押してください。</p>}</div>
        </form>}
        <Link className="home-link" href="/">← あそび方・進み具合を見る</Link>
      </> : <>
        <div className="home-art" aria-hidden="true"><span>WHO’S</span><div className="mystery-eyes">◉　◉</div><span>THIS MENTOR?</span><i>?</i></div>
        <h2 className="question">その目、見覚えある？</h2><p className="intro">会場に隠れたメンターを見つけよう。<br/>手がかりは、シルエットの「目」だけ！</p>
        <ol className="steps"><li><b>01</b><span>会場でシルエットの紙を探す</span></li><li><b>02</b><span>紙のQRコードを読み取る</span></li><li><b>03</b><span>メンター名を答えて全問クリア！</span></li></ol>
        <div className="scan-prompt"><span aria-hidden="true">⌗</span>さあ、会場のQRコードを探そう！</div>
        <p className="demo-note">現在は全{ids.length}問のダミーデータで公開準備中</p>
      </>}
      {warning && <p className="storage-warning" role="alert">{warning}</p>}
      <p className="local-note">正解の記録は、このブラウザに保存されます。</p>
    </main>
  </div>;
}
