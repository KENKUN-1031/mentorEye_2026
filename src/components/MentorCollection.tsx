"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { useQuizProgress } from "@/hooks/useQuizProgress";
import styles from "./MentorCollection.module.css";

type Mentor = { id: string; imagePath: string; imageWidth: number; imageHeight: number };
type Props = { ids: string[]; mentors: Mentor[] };

export default function MentorCollection({ ids, mentors }: Props) {
  const { solved, mentorSolved, ready, warning } = useQuizProgress(ids);
  const [filter, setFilter] = useState<"all" | "collected" | "challenge">("all");
  const collectedIds = new Set(solved);
  const clearedIds = new Set(mentorSolved);
  const complete = ready && ids.length > 0 && ids.every(id => collectedIds.has(id) && clearedIds.has(id));
  const visibleMentors = mentors.map((mentor, index) => ({ ...mentor, number: String(index + 1).padStart(2, "0") })).filter(({ id }) =>
    filter === "all" || (collectedIds.has(id) && (filter === "collected" || !clearedIds.has(id)))
  );

  return <main className={styles.page}>
    <section className={styles.book} aria-labelledby="collection-title">
      <header className={styles.header}>
        <Image className={styles.brandIcon} src="/brand/mentor-eye.webp" alt="MENTOR EYEのアイコン" width={88} height={88} loading="eager" />
        <p className={styles.eyebrow}>MENTOR EYE / MY COLLECTION</p>
        <h1 id="collection-title" className={styles.title}>メンター図鑑<span>！</span></h1>
        <p className={styles.description}>見つけたメンターが、ここに集まる。</p>
      </header>

      <div className={styles.stats} aria-live="polite">
        <p><span>見つけたメンター</span><strong>{ready ? solved.length : "–"}<small> / {ids.length}</small></strong></p>
        <p><span>クイズもクリア</span><strong>{ready ? mentorSolved.length : "–"}<small> / {ids.length}</small></strong></p>
      </div>

      {complete && <section className={styles.complete} role="status">
        <span aria-hidden="true">★ ★ ★</span><h2>図鑑コンプリート！</h2><p>すべてのメンターのクイズをクリア！</p>
      </section>}

      <div className={styles.collectionHeading}>
        <h2>あつめたメンター</h2>
        <p><span className={styles.goldDot} aria-hidden="true"/>ゴールドの縁はクイズ正解！</p>
      </div>
      {!ready ? <p className={styles.notice} role="status">図鑑を読み込み中…</p> : <>
        {solved.length === 0 && <p className={styles.notice}>まだ見つかっていないみたい。<br/>会場のQRコードから、最初のメンターを探そう！</p>}
        {solved.length > 0 && <p className={styles.hint}>アイコンを押すと、そのメンターのクイズへ！</p>}
        <div className={styles.filters} role="group" aria-label="メンターの絞り込み">
          <button type="button" aria-pressed={filter === "all"} onClick={() => setFilter("all")}>すべて <span>{mentors.length}</span></button>
          <button type="button" aria-pressed={filter === "collected"} onClick={() => setFilter("collected")}>発見済み <span>{solved.length}</span></button>
          <button type="button" aria-pressed={filter === "challenge"} onClick={() => setFilter("challenge")}>クイズ未クリア <span>{solved.length - mentorSolved.length}</span></button>
        </div>
        <p className={styles.resultCount} role="status">{visibleMentors.length}人を表示</p>
        {visibleMentors.length === 0 && filter !== "all" && <p className={styles.notice}>{filter === "challenge" && solved.length > 0 ? "見つけたメンターのクイズは、すべてクリア！" : "会場のQRコードからメンターを見つけよう！"}</p>}
        <ul className={styles.grid}>
          {visibleMentors.map(({ id, imagePath, imageWidth, imageHeight, number }) => {
            const collected = collectedIds.has(id);
            const cleared = clearedIds.has(id);
            return <li key={id}>
              {collected ? <Link href={`/quiz/${id}`} prefetch={false} className={`${styles.card} ${cleared ? styles.cleared : ""}`} aria-label={`No.${number}のメンター。${cleared ? "クイズ正解済み。クイズ画面を見る" : "メンタークイズに挑戦"}`}>
                <span className={styles.number}>No.{number}</span>
                <span className={styles.icon}>
                  <Image src={imagePath} alt="" width={imageWidth} height={imageHeight} sizes="76px"/>
                  {cleared && <span className={styles.medal} aria-hidden="true">★</span>}
                </span>
                <span className={styles.status}>{cleared ? "★ 正解！" : "クイズへ →"}</span>
              </Link> : <div className={`${styles.card} ${styles.locked}`} aria-label={`No.${number}のメンター。まだ見つかっていません`}>
                <span className={styles.number}>No.{number}</span>
                <span className={styles.icon} aria-hidden="true">?</span>
                <span className={styles.status}>未発見</span>
              </div>}
            </li>;
          })}
        </ul>
      </>}

      <div className={styles.qrNote}><span aria-hidden="true">⌗</span><p>新しいメンターは<br/><strong>会場のQRコードから見つけよう！</strong></p></div>
      <details className={styles.instructions}>
        <summary>あそび方</summary>
        <ol>
          <li>会場のシルエットの紙を見つけて、QRコードを読み取る。</li>
          <li>メンター名を当てると、図鑑にアイコンが追加される！</li>
          <li>そのメンターのクイズにも正解すると、アイコンの縁がゴールドに！</li>
        </ol>
        <p>クイズはあとからでもOK。図鑑のアイコンから続きに挑戦できるよ。</p>
      </details>
      {warning && <p className="storage-warning" role="alert">{warning}</p>}
      <p className={styles.localNote}>図鑑の記録は、このブラウザに保存されます。</p>
    </section>
    <p className={styles.footer}>LOOK AT THE EYES. FIND THE MENTOR.</p>
  </main>;
}
