"use client";
import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import QuizSilhouette from "@/components/QuizSilhouette";
import QuizAnswerForm from "@/components/QuizAnswerForm";
import { useScreenViewport } from "@/hooks/useScreenViewport";
import { useQuizProgress } from "@/hooks/useQuizProgress";
type PortraitImage = { imagePath: string; imageWidth: number; imageHeight: number };
type Props = { ids: string[]; quiz: { id: string; image: PortraitImage; originalImage: PortraitImage; mentorQuestion: string } };
export default function QuizExperience({ ids, quiz }: Props) {
  const [animateReveal, setAnimateReveal] = useState(false);
  const screenRef = useScreenViewport();
  const { solved, mentorSolved, ready, warning, markSolved } = useQuizProgress(ids);
  const complete = ready && ids.length > 0 && ids.every(id => solved.includes(id) && mentorSolved.includes(id));
  const correct = solved.includes(quiz.id);
  const mentorCorrect = mentorSolved.includes(quiz.id);
  const revealed = ready && correct;
  const image = revealed ? quiz.originalImage : quiz.image;
  return <div ref={screenRef} className={`site-shell screen-shell question-screen${ready && correct && !mentorCorrect ? " mentor-screen" : ""}`}>
    <main className="quiz-sheet">
      <div className="eyebrow">LOOK AT THE EYES. FIND THE MENTOR.</div>
      <h1 className="title"><Image className="quiz-brand-icon" src="/brand/mentor-eye.webp" alt="" width={32} height={32} loading="eager" /><span>シルエット</span><span>クイズ<span className="pink">！</span></span></h1>
      <div className="progress" aria-live="polite"><span>シルエット正解数</span><strong>{ready ? solved.length : "–"}<small> / {ids.length}</small></strong><div className="progress-dots" aria-hidden="true">{ids.map((id, i) => <i key={id} className={ready && i < solved.length ? "filled" : ""}>★</i>)}</div></div>
      <p className="mentor-progress" aria-live="polite">メンタークイズ正解数 <strong>{ready ? mentorSolved.length : "–"} / {ids.length}</strong></p>
      <>
        <div className="question-meta"><span>MISSION {String(ids.indexOf(quiz.id) + 1).padStart(2, "0")}</span><span>{correct ? "STEP 2 / 2 メンタークイズ" : "STEP 1 / 2 シルエット"}</span></div>
        <QuizSilhouette key={image.imagePath} image={image} revealed={revealed} animateReveal={animateReveal}/>
        {!ready ? <p role="status">履歴を読み込み中…</p> : mentorCorrect ? <section className="success" role="status"><span>{complete ? "★ 全問クリア！ ★" : "★ クイズも正解！ ★"}</span><p>{complete ? "すべてのメンターとクイズをクリア！挑戦してくれてありがとう！" : "このメンターの問題は両方クリア！会場で次のQRコードを探そう。"}</p></section> : correct ? <section className="mentor-challenge" aria-label="メンタークイズ">
          <p className="stage-success" role="status">★ シルエット正解！</p>
          <p className="challenge-intro">次は、このメンターについてのクイズ！</p>
          <QuizAnswerForm key={`${quiz.id}:mentor`} id={quiz.id} stage="mentor" question={quiz.mentorQuestion} onCorrect={() => markSolved(quiz.id, "mentor")}/>
        </section> : <QuizAnswerForm key={`${quiz.id}:silhouette`} id={quiz.id} stage="silhouette" question="このメンターは誰だ！？" onCorrect={() => { setAnimateReveal(true); markSolved(quiz.id); }}/>}
        <Link className="home-link" href="/" prefetch={false}><span aria-hidden="true">←</span>挑戦ログへ戻る</Link>
      </>
      {warning && <p className="storage-warning" role="alert">{warning}</p>}
      <p className="local-note">正解の記録は、このブラウザに保存されます。</p>
    </main>
  </div>;
}
