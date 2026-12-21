import Link from "next/link";
export default function NotFound() { return <main className="not-found quiz-sheet"><p className="eyebrow">MISSION NOT FOUND</p><h1>404<span className="pink">!</span></h1><h2>この問題は見つからないみたい。</h2><p>会場のQRコードを、もう一度読み取ってね。</p><Link className="answer-button" href="/">ホームへ戻る ↗</Link></main>; }
