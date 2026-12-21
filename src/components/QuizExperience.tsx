"use client";
import Link from "next/link";
import QuizSilhouette from "@/components/QuizSilhouette";
import QuizAnswerForm from "@/components/QuizAnswerForm";
import { useScreenViewport } from "@/hooks/useScreenViewport";
import { useQuizProgress } from "@/hooks/useQuizProgress";
type Props = { ids: string[]; quiz?: { id: string; imagePath: string; mentorQuestion: string } };
export default function QuizExperience({ ids, quiz }: Props) {
  const screenRef = useScreenViewport();
  const { solved, mentorSolved, ready, warning, markSolved } = useQuizProgress(ids);
  const complete = ready && ids.length > 0 && ids.every(id => solved.includes(id) && mentorSolved.includes(id));
  const correct = quiz && solved.includes(quiz.id);
  const mentorCorrect = quiz && mentorSolved.includes(quiz.id);
  return <div ref={screenRef} className={`site-shell screen-shell ${quiz ? "question-screen" : "welcome-screen"}${ready && correct && !mentorCorrect ? " mentor-screen" : ""}`}>
    <main className="quiz-sheet">
      <div className="eyebrow">LOOK AT THE EYES. FIND THE MENTOR.</div>
      <h1 className="title"><span>シルエット</span><span>クイズ<span className="pink">！</span></span></h1>
      <div className="progress" aria-live="polite"><span>シルエット正解数</span><strong>{ready ? solved.length : "–"}<small> / {ids.length}</small></strong><div className="progress-dots" aria-hidden="true">{ids.map((id, i) => <i key={id} className={ready && i < solved.length ? "filled" : ""}>★</i>)}</div></div>
      <p className="mentor-progress" aria-live="polite">メンタークイズ正解数 <strong>{ready ? mentorSolved.length : "–"} / {ids.length}</strong></p>
      {complete && !quiz && <section className="celebrate" role="status"><span>★ ALL CLEAR ★</span><h2>全問クリア！</h2><p>すべてのメンターとクイズをクリア！<br/>挑戦してくれてありがとう！</p></section>}
      {quiz ? <>
        <div className="question-meta"><span>MISSION {String(ids.indexOf(quiz.id) + 1).padStart(2, "0")}</span><span>{correct ? "STEP 2 / 2 メンタークイズ" : "STEP 1 / 2 シルエット"}</span></div>
        <QuizSilhouette imagePath={quiz.imagePath}/>
        {!ready ? <p role="status">履歴を読み込み中…</p> : mentorCorrect ? <section className="success" role="status"><span>{complete ? "★ 全問クリア！ ★" : "★ クイズも正解！ ★"}</span><p>{complete ? "すべてのメンターとクイズをクリア！挑戦してくれてありがとう！" : "このメンターの問題は両方クリア！会場で次のQRコードを探そう。"}</p></section> : correct ? <section className="mentor-challenge" aria-label="メンタークイズ">
          <p className="stage-success" role="status">★ シルエット正解！</p>
          <p className="challenge-intro">次は、このメンターについてのクイズ！</p>
          <QuizAnswerForm key={`${quiz.id}:mentor`} id={quiz.id} stage="mentor" question={quiz.mentorQuestion} onCorrect={() => markSolved(quiz.id, "mentor")}/>
        </section> : <QuizAnswerForm key={`${quiz.id}:silhouette`} id={quiz.id} stage="silhouette" question="このメンターは誰だ！？" onCorrect={() => markSolved(quiz.id)}/>}
        <Link className="home-link" href="/">← あそび方・進み具合を見る</Link>
      </> : <>
        <div className="home-art" aria-hidden="true"><span>WHO’S</span><div className="mystery-eyes">◉　◉</div><span>THIS MENTOR?</span><i>?</i></div>
        <h2 className="question">その目、見覚えある？</h2><p className="intro">会場に隠れたメンターを見つけよう。<br/>名前を当てたら、そのメンターのクイズに挑戦！</p>
        <ol className="steps"><li><b>01</b><span>会場でシルエットの紙を探す</span></li><li><b>02</b><span>紙のQRコードからメンター名を答える</span></li><li><b>03</b><span>続けてメンタークイズにも答えよう！</span></li></ol>
        <div className="scan-prompt"><span aria-hidden="true">⌗</span>さあ、会場のQRコードを探そう！</div>
      </>}
      {warning && <p className="storage-warning" role="alert">{warning}</p>}
      <p className="local-note">正解の記録は、このブラウザに保存されます。</p>
    </main>
  </div>;
}
