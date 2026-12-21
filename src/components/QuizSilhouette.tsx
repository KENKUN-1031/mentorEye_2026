"use client";

import Image from "next/image";
import { useState, type CSSProperties } from "react";

export default function QuizSilhouette({ imagePath }: { imagePath: string }) {
  const [ratio, setRatio] = useState(1);
  return (
    <div className="portrait-slot">
      <div className="portrait" style={{ "--image-ratio": ratio } as CSSProperties}>
        <span className="star star-one" aria-hidden="true">★</span>
        <Image
          src={imagePath}
          alt="目を手がかりに答えるメンターのシルエット（ダミー画像）"
          fill
          sizes="(max-width: 430px) calc(100vw - 90px), 412px"
          preload
          onLoad={event => {
            const { naturalWidth, naturalHeight } = event.currentTarget;
            if (naturalWidth > 0 && naturalHeight > 0) setRatio(naturalWidth / naturalHeight);
          }}
        />
        <span className="star star-two" aria-hidden="true">✦</span>
        <span className="sample">DEMO IMAGE</span>
      </div>
    </div>
  );
}
