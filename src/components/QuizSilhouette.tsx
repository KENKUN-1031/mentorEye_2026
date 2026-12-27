"use client";

import Image from "next/image";
import { useState, type CSSProperties } from "react";

export default function QuizSilhouette({ image, revealed, animateReveal }: {
  image: { imagePath: string; imageWidth: number; imageHeight: number };
  revealed: boolean;
  animateReveal: boolean;
}) {
  const [loaded, setLoaded] = useState(false);
  const celebrating = revealed && animateReveal;
  const ratio = image.imageWidth / image.imageHeight;
  return (
    <div className="portrait-slot">
      <div className={`portrait${celebrating ? loaded ? " portrait-reveal" : " portrait-reveal-pending" : ""}`} style={{ "--image-ratio": ratio } as CSSProperties}>
        {!revealed && <span className="star star-one" aria-hidden="true">★</span>}
        <Image
          src={image.imagePath}
          alt={revealed ? "正解したメンターの元写真" : "目を手がかりに答えるメンターのシルエット"}
          fill
          sizes="(max-width: 430px) calc(100vw - 90px), 412px"
          preload
          onLoad={() => setLoaded(true)}
        />
        {celebrating && loaded && <span className="portrait-sparkles" aria-hidden="true">
          <i>✦</i><i>★</i><i>✧</i><i>✦</i><i>★</i><i>✧</i>
        </span>}
        {!revealed && <span className="star star-two" aria-hidden="true">✦</span>}
      </div>
    </div>
  );
}
