# mentorEye

Next.js 16.2.10 / React 19 / TypeScript / App Router / Tailwind CSS 4 / ESLint。
パッケージ管理は npm、Node.js は 24 系を使用します。

## ローカル開発

```bash
nvm use
npm ci
npm run dev
```

nvm を利用しない場合は Node.js 24 系を用意してください。
http://localhost:3000 を開くと初期画面が表示されます。
画面は `src/app/page.tsx`、共通レイアウトは `src/app/layout.tsx`、
共通 CSS は `src/app/globals.css` で編集できます。`@/*` は `src/*` を指します。

## 検証・本番起動

```bash
npm run lint
npm run typecheck
npm run build
npm start
```

`npm start` はビルド済みアプリを起動します。開発時には `npm run dev` を使用します。
依存関係の再現性を保つため、`package-lock.json` もリポジトリに含めてください。

## 環境変数

初期状態では環境変数は不要です。必要になったら `.env.example` に変数名を追加し、
ローカルの値は `.env.local` に設定します。

```bash
cp .env.example .env.local
```

`.env.local` は Git の管理対象外です。ブラウザに公開する値にだけ `NEXT_PUBLIC_` を付け、
秘密鍵・トークンには付けないでください。
Vercel では Project Settings → Environment Variables に設定し、
Production / Preview / Development の適用先を選んでから再デプロイします。

## Vercel へのデプロイ

1. このディレクトリを GitHub などの Git リポジトリに push します。
2. Vercel の Add New → Project からリポジトリを import します。
3. Root Directory はこの `package.json` があるディレクトリを指定します。
4. Framework Preset は **Next.js**、Node.js は **24.x** を確認します。
5. Build Command は `npm run build`、Output Directory は既定値のままにします。
6. 必要な環境変数を設定して Deploy します。

標準の Next.js 構成なので `vercel.json` は不要です。
`package.json` の `engines.node` で Node.js 24 系を指定しています。
初回デプロイ後は、連携した Git の更新から自動デプロイできます。

参考: [Next.js on Vercel](https://vercel.com/docs/frameworks/full-stack/nextjs)、
[Node.js versions](https://vercel.com/docs/functions/runtimes/node-js/node-js-versions)。

## シルエットクイズの運用

既存の初期ファイルは `implementation-backup/` に保存しています。外部API、DB、認証、環境変数は不要です。完全静的エクスポートは利用せず、回答APIを含む通常のNext.jsアプリとしてデプロイしてください。今回はデプロイしていません。Vercelの最新の利用条件・枠は運用前に確認してください。

### 問題と画像の差し替え

`src/data/quizzes.server.ts` に問題を一元管理しています。現在の名前とSVGは**練習用ダミー**です。

| ID | ダミー正解・別表記 | QR用URL例 |
| --- | --- | --- |
| a7k2 | さくら、さくら先生 | https://your-domain.example/quiz/a7k2 |
| b3m8 | そら、そら先生 | https://your-domain.example/quiz/b3m8 |
| c9p4 | りん、Rin | https://your-domain.example/quiz/c9p4 |

追加するときは意味を持たない一意な4〜32文字の英小文字・数字ID、画像パス、許容する回答配列を登録します。`public/silhouettes/` の画像と紙の印刷画像を同一にしてください。名前を画像ファイル名・alt・タイトルに使わず、画像のメタデータにも答えを残さないでください。本番への差し替え時は画面のダミー表記・画像のDEMO表示も変更します。トップページに問題一覧は掲載しません。QRはすべて同じ公開ドメインを使用してください。生成・印刷機能は含みません。

照合はNFKC・前後空白除去・英字小文字化・カタカナ→ひらがな変換後の完全一致です。内部の空白除去や部分一致はしません。回答一覧はserver-onlyで保護し、APIは正誤だけを返します。

履歴キーは `silhouette-quiz:v1`。現行IDだけを重複なく数えます。履歴が壊れたり保存を拒否された場合は警告し、画面内で続行できます。履歴は同じ端末・ブラウザ・オリジン専用で、利用者による変更が可能です。ランキングや厳密な集計には使えません。

### 動作確認

`npm run lint`、`npm run typecheck`、`npm run build` を実行します。起動後は各QR用パスで、不正解→再回答、表記揺れ、正解後リロード、別問題への移動、3問クリア、不正IDの404を確認してください。ブラウザの開発者ツールでオフライン・localStorage禁止・破損データも確認できます。公開HTML・RSC・クライアントJSには回答配列が含まれないことを確認します。

### 実装時の検証結果

- Lint・型チェック・Webpack本番ビルド成功。`npm run build` はポート作成が制限された環境でも検証できるWebpackを使用します。
- `npm test`：正規化、履歴の重複・旧ID除去と破損検出、回答APIの正誤と別表記、不正入力の4テスト成功。APIはRequest/Responseで直接実行しています。
- 実行環境がサーバーのlistenをEPERMで拒否したため、HTTP経由・実ブラウザの操作、モバイル実機、localStorageの保存禁止・リロード・複数タブ同期、通信エラー表示、404のHTTP応答は未検証です。通常の環境で起動後に確認してください。

### スマートフォンの表示

320px幅から可変幅で表示し、360px以下では文字・余白を縮小します。ノッチ・ホームバーのsafe area、横向き、入力欄16px以上、48px以上のリンク操作領域、56px以上の入力・回答ボタン、画像全体の表示に対応しています。ズームは禁止していません。

レスポンシブ調整後にLint・型チェック・本番ビルドは成功しています。ただし本環境ではローカルサーバー起動がEPERMで拒否されるため、端末幅での描画・実機操作は未確認です。公開前に320/360/375/390/412/430px幅と横向きで、iOS Safari・Android Chromeの入力キーボード表示時、文字拡大時を確認してください。

### フォント

全体に Google Fonts の Mochiy Pop One（400）を使用しています。ビルド環境の外部通信に依存しないよう、Google FontsのCSSをブラウザで読み込む方式です。閲覧時にはGoogle Fontsへの通信が必要で、取得できない場合は日本語システムフォントを表示します。

## ライセンス

[MIT License](./LICENSE)。著作権者表記はローカルGit設定の `KENKUN-1031` を使用しています。

Gitには `package-lock.json`・ソース・`public/`・`.env.example` を含め、依存パッケージ・ビルド成果物・実際の環境変数・`.vercel/`・ローカルバックアップは含めません。Vercelのビルド時に必要なファイルは再生成されます。
