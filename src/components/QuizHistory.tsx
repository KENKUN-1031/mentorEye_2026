"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { useQuizProgress } from "@/hooks/useQuizProgress";
import styles from "./QuizHistory.module.css";

type Mentor = { id: string; displayName: string; imagePath: string; imageWidth: number; imageHeight: number };
type Props = { ids: string[]; mentors: Mentor[] };
type Filter = "all" | "challenge" | "cleared";

export default function QuizHistory({ ids, mentors }: Props) {
  const { solved, mentorSolved, ready, warning } = useQuizProgress(ids);
  const [filter, setFilter] = useState<Filter>("all");
  const clearedIds = new Set(mentorSolved);
  const mentorById = new Map(mentors.map(mentor => [mentor.id, mentor]));
  // Saved IDs retain the order of first correct answers, including existing records.
  const history = solved.flatMap((id, index) => {
    const mentor = mentorById.get(id);
    return mentor ? [{ ...mentor, entry: index + 1, mission: String(ids.indexOf(id) + 1).padStart(2, "0") }] : [];
  }).reverse();
  const visibleHistory = history.filter(({ id }) =>
    filter === "all" || (filter === "cleared" ? clearedIds.has(id) : !clearedIds.has(id))
  );

  return <main className={styles.page}>
    <section className={styles.panel} aria-labelledby="history-title">
      <header className={styles.header}>
        <Image className={styles.brandIcon} src="/brand/mentor-eye.webp" alt="MENTOR EYEのアイコン" width={88} height={88} loading="eager" />
        <p className={styles.eyebrow}>DIGITAL SERVICE SQUARE</p>
        <h1 id="history-title" className={styles.title}>シルエットクイズ<span>！</span></h1>
        <p className={styles.description}>「わかった！」の記録を、あとからもう一度。</p>
      </header>

      <div className={styles.stats} aria-live="polite">
        <p><span>シルエット正解</span><strong>{ready ? solved.length : "–"}<small>件</small></strong></p>
        <p><span>メンタークイズ正解</span><strong>{ready ? mentorSolved.length : "–"}<small>件</small></strong></p>
      </div>

      <div className={styles.historyHeading}>
        <div><p className={styles.logLabel}>MY QUIZ LOG</p><h2>これまでの挑戦ログ</h2></div>
        <span className={styles.orderLabel}>新しい記録から</span>
      </div>
      {!ready ? <p className={styles.notice} role="status">挑戦ログを読み込み中…</p> : solved.length === 0 ? <div className={styles.empty}>
        <span className={styles.emptyIcon} aria-hidden="true">↳</span>
        <h3>最初の「わかった！」を記録しよう</h3>
        <p>会場のQRコードからシルエットクイズに挑戦！<br/>正解すると、ここにログが残るよ。</p>
      </div> : <>
        <p className={styles.hint}>正解したシルエットを記録しています。クイズの続きもここから！</p>
        <div className={styles.filters} role="group" aria-label="挑戦ログの絞り込み">
          <button type="button" aria-pressed={filter === "all"} onClick={() => setFilter("all")}>すべて <span>{solved.length}</span></button>
          <button type="button" aria-pressed={filter === "challenge"} onClick={() => setFilter("challenge")}>続きから <span>{solved.length - mentorSolved.length}</span></button>
          <button type="button" aria-pressed={filter === "cleared"} onClick={() => setFilter("cleared")}>クイズも正解 <span>{mentorSolved.length}</span></button>
        </div>
        <p className={styles.resultCount} role="status">{visibleHistory.length}件のログ</p>
        {visibleHistory.length === 0 && <p className={styles.notice}>{filter === "challenge" ? "記録したメンターのクイズは、すべて正解済み！" : "メンタークイズに正解すると、ここに表示されるよ。"}</p>}
        <ol className={styles.timeline} aria-label="シルエットに正解した順の履歴（新しい順）">
          {visibleHistory.map(({ id, displayName, imagePath, imageWidth, imageHeight, entry, mission }) => {
            const cleared = clearedIds.has(id);
            return <li key={id} className={styles.entry}>
              <Link href={`/quiz/${id}`} prefetch={false} className={styles.record} aria-label={`ログ${entry}、${displayName}、ミッション${mission}。シルエット正解済み。${cleared ? "メンタークイズ正解済み。記録を見る" : "メンタークイズの続きに挑戦"}`}>
                <span className={styles.thumbnail}><Image src={imagePath} alt="" width={imageWidth} height={imageHeight} sizes="64px" /></span>
                <span className={styles.recordBody}>
                  <span className={styles.recordMeta}>LOG {String(entry).padStart(2, "0")}<span>MISSION {mission}</span></span>
                  <span className={styles.recordTitle}>{displayName}</span>
                  <span className={styles.silhouetteStatus}>✓ シルエット正解！</span>
                  <span className={`${styles.status} ${cleared ? styles.cleared : ""}`}>{cleared ? "✓ メンタークイズも正解" : "メンタークイズはこれから"}</span>
                  <span className={styles.recordAction}>{cleared ? "記録を見る" : "続きに挑戦"}<span aria-hidden="true"> →</span></span>
                </span>
              </Link>
            </li>;
          })}
        </ol>
      </>}

      <div className={styles.qrNote}><span aria-hidden="true">⌗</span><p>次の挑戦は<br/><strong>会場のQRコードから！</strong></p></div>
      <details className={styles.instructions}>
        <summary>あそび方・ログについて</summary>
        <ol>
          <li>会場のシルエットの紙を見つけて、QRコードを読み取る。</li>
          <li>メンター名を当てると、正解したシルエットがログに残る！</li>
          <li>そのメンターのクイズにも挑戦。正解するとログに記録されるよ。</li>
        </ol>
        <p>クイズはあとからでもOK。挑戦ログから続きに戻れるよ。</p>
      </details>
      {warning && <p className="storage-warning" role="alert">{warning}</p>}
      <p className={styles.localNote}>挑戦ログは、このブラウザに自動で保存されます。</p>
    </section>
    <p className={styles.footer}>LOOK AT THE EYES. FIND THE MENTOR.</p>
  </main>;
}
