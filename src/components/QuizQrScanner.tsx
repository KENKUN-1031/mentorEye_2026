"use client";

import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { getQuizQrPath } from "@/lib/quizQr";
import styles from "./QuizQrScanner.module.css";

function cameraError(error: unknown) {
  const name = error instanceof Error ? error.name : "";
  if (name === "NotAllowedError" || name === "SecurityError") return "カメラを使えませんでした。ブラウザの設定でカメラを許可して、もう一度試してね。";
  if (name === "NotFoundError" || name === "OverconstrainedError") return "カメラが見つかりませんでした。カメラのあるスマートフォンで開いてね。";
  if (name === "NotReadableError") return "カメラを起動できませんでした。他のアプリでカメラを使っている場合は閉じて、もう一度試してね。";
  return "読み取りを開始できませんでした。もう一度試すか、スマホのカメラアプリでQRコードを読み取ってね。";
}

function ScannerDialog({ ids, onClose, onDetected }: {
  ids: string[];
  onClose: () => void;
  onDetected: (path: string) => void;
}) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const [attempt, setAttempt] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState("カメラの起動中… 初回はカメラの利用を許可してね。");

  useLayoutEffect(() => {
    const dialog = dialogRef.current;
    dialog?.showModal();
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const closeWhenHidden = () => { if (document.hidden) onClose(); };
    document.addEventListener("visibilitychange", closeWhenHidden);
    window.addEventListener("pagehide", onClose);
    return () => {
      dialog?.close();
      document.body.style.overflow = previousOverflow;
      document.removeEventListener("visibilitychange", closeWhenHidden);
      window.removeEventListener("pagehide", onClose);
    };
  }, [onClose]);

  useEffect(() => {
    let disposed = false;
    let stream: MediaStream | undefined;
    let timer: ReturnType<typeof setTimeout> | undefined;
    const video = videoRef.current;
    const stop = () => {
      clearTimeout(timer);
      stream?.getTracks().forEach(track => track.stop());
      if (video) video.srcObject = null;
    };

    async function start() {
      try {
        if (!window.isSecureContext || !navigator.mediaDevices?.getUserMedia) {
          throw new Error("CameraUnavailable");
        }
        // Load the decoder only after the user opens the scanner.
        const { default: jsQR } = await import("jsqr");
        if (disposed) return;
        stream = await navigator.mediaDevices.getUserMedia({
          audio: false,
          video: { facingMode: { ideal: "environment" }, width: { ideal: 1280 }, height: { ideal: 720 } },
        });
        if (disposed || !video) { stop(); return; }
        video.srcObject = stream;
        await video.play();
        if (disposed) { stop(); return; }
        setMessage("会場のQRコードをカメラに映してね。");
        const canvas = document.createElement("canvas");
        const context = canvas.getContext("2d", { willReadFrequently: true });
        if (!context) throw new Error("CanvasUnavailable");
        const scan = () => {
          if (disposed) return;
          try {
            if (video.readyState >= 2 && video.videoWidth && video.videoHeight) {
              const scale = Math.min(1, 960 / Math.max(video.videoWidth, video.videoHeight));
              canvas.width = Math.round(video.videoWidth * scale);
              canvas.height = Math.round(video.videoHeight * scale);
              context.drawImage(video, 0, 0, canvas.width, canvas.height);
              const pixels = context.getImageData(0, 0, canvas.width, canvas.height);
              const code = jsQR(pixels.data, pixels.width, pixels.height);
              if (code) {
                const path = getQuizQrPath(code.data, window.location.origin, ids);
                if (path) { stop(); onDetected(path); return; }
                setMessage("このクイズのQRコードを読み取ってね。会場の紙にあるQRコードを試してみよう！");
              }
            }
            timer = setTimeout(scan, 250);
          } catch (error) {
            stop();
            if (!disposed) setError(cameraError(error));
          }
        };
        scan();
      } catch (error) {
        stop();
        if (!disposed) setError(cameraError(error));
      }
    }
    void start();
    return () => { disposed = true; stop(); };
  }, [attempt, ids, onDetected]);

  return <dialog ref={dialogRef} className={styles.dialog} aria-labelledby="qr-title" aria-describedby="qr-help" onCancel={event => { event.preventDefault(); onClose(); }}>
    <div className={styles.heading}>
      <h2 id="qr-title">QRコードを読む</h2>
      <button type="button" className={styles.close} onClick={onClose} autoFocus>閉じる <span aria-hidden="true">×</span></button>
    </div>
    <p id="qr-help" className={styles.help}>会場のQRコードを映すと<br/>そのメンターの問題に進めるよ！</p>
    <div className={styles.preview} hidden={!!error}>
      <video ref={videoRef} muted playsInline aria-label="QRコード読み取り用のカメラ映像" />
      <span className={styles.guide} aria-hidden="true" />
    </div>
    {error ? <div className={styles.error}>
      <p role="alert">{error}</p>
      <button type="button" className={styles.retry} onClick={() => {
        setError(null);
        setMessage("カメラをもう一度起動しています…");
        setAttempt(value => value + 1);
      }}>もう一度試す</button>
      <p>読み取れないときは、スマホのカメラアプリからも参加できるよ。</p>
    </div> : <p className={styles.message} role="status">{message}</p>}
  </dialog>;
}

export default function QuizQrScanner({ ids }: { ids: string[] }) {
  const [open, setOpen] = useState(false);
  const router = useRouter();
  const close = useCallback(() => setOpen(false), []);
  const detected = useCallback((path: string) => {
    setOpen(false);
    router.push(path);
  }, [router]);

  return <>
    <div className={styles.dock}>
      <button type="button" className={styles.launch} aria-haspopup="dialog" onClick={() => setOpen(true)}>
        <svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
          <path d="M8 3H3v5M16 3h5v5M21 16v5h-5M8 21H3v-5" />
          <path d="M7 7h3v3H7zM14 7h3v3h-3zM7 14h3v3H7zM14 14h3v3h-3z" />
        </svg>
        QRを読む
      </button>
    </div>
    {open && <ScannerDialog ids={ids} onClose={close} onDetected={detected} />}
  </>;
}
