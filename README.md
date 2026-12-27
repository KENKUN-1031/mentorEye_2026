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

## サービス内のQR読み取り

右下の「QRを読む」からカメラを開き、会場のQRコードを読み取れます。初回はブラウザのカメラ利用を許可してください。カメラを使うには HTTPS または localhost でのアクセスが必要です。

- 読み取り対象は、現在と同じオリジンの `/quiz/登録済みID`。それ以外のQRは案内を表示して読み取りを続けます。
- 映像の解析はブラウザ内で行います。画面を閉じる・問題へ移動する・タブを離れるとカメラを停止します。
- QRボタン用に画面下部の余白を確保し、回答入力中はボタンを隠します。カメラを使えない場合は、通常のカメラアプリからも参加できます。

## 検証・本番起動

```bash
npm run lint
npm run typecheck
npm test
npm run build
npm start
```

`npm start` はビルド済みアプリを起動します。開発時には `npm run dev` を使用します。
依存関係の再現性を保つため、`package-lock.json` もリポジトリに含めてください。

## Vercelの通信量・実行回数を抑える構成

- `/` と登録済みの `/quiz/[id]` はビルド時に静的生成し、閲覧のたびにサーバーで描画しません。未登録IDは404です。メンターを追加・変更したら再デプロイしてください。
- 図鑑と「図鑑へ戻る」のリンクは `prefetch={false}`。押していない問題を自動で先読みしません。
- `npm run dev`・`npm run build`・`npm run typecheck` の前に、`scripts/prepare-images.mjs` が `public/silhouettes/` の画像を処理します。写真は問題用（最大828×1242）と図鑑用（最大228×304）のWebPを作成し、SVGとアニメーションは原形を維持します。切り抜き・引き伸ばしはしません。
- 生成先は `public/mentor-assets/`、対応表は `src/data/mentor-images.generated.ts`。どちらもGit管理対象外で、Vercelのビルドでも自動生成します。開発中に画像を追加・差し替えたら `npm run images:prepare` を実行してください。画像パスは `public/silhouettes/` 配下を指定します。
- 指定した画像が対応表にない場合は、図鑑・クイズ画面に「画像準備中」を表示します。実画像を指定どおりのファイル名・拡張子で配置し、`npm run images:prepare` を実行すると反映されます。
- 配信用画像は内容と変換設定から作るハッシュ付きURLで、`Cache-Control: public, max-age=31536000, immutable` を設定します。画像を差し替えるとURLも変わります。
- `images.unoptimized: true` により、閲覧時のVercel Image Optimizationは利用しません。未圧縮の原本を直接配る代わりに、上記で生成した小さな画像を配ります。今後別の画像コンポーネントを追加する場合も、原本サイズに注意してください。
- 図鑑画像は既定の遅延読み込み。履歴はlocalStorageに保存し、DB・ポーリングは使用しません。サーバー処理は回答ボタンを押したときのAPIのみです。APIは正誤だけを返し、正解配列は公開しません。

現在の `test1.jpg` 原本164,239バイトに対し、問題用WebPは71,506バイト、図鑑用は10,232バイトです（原本比でそれぞれ約56%・94%削減。以前のVercel画像変換後サイズとの比較ではありません）。追加画像の削減率は内容によって異なります。

料金はVercelの契約プラン・実際のアクセス数・リクエスト数・再回答数で変わります。例として300人が100人分のシルエットと追加クイズを各1回ずつ送信すると、回答APIは60,000回です。不正解の再送信、ボット等のアクセスは別途加算されます。

[Hobbyの利用枠](https://vercel.com/docs/plans/hobby)・[Image Optimizationの使用量](https://vercel.com/docs/image-optimization/managing-image-optimization-costs)はデプロイ前に確認してください。Hobbyは個人の非商用向けです。Pro等で追加従量課金を抑える場合は、[Spend Management](https://vercel.com/docs/spend-management)の予算通知と本番の自動停止を検討してください。予算通知だけでは課金は止まらず、自動停止も即時ではありません。ここではアカウント設定やデプロイは変更していません。

起動済みの開発サーバーと出力を分けて本番ビルドを確認する場合:

```bash
MENTOREYE_BUILD_DIR=.next-verify npm run build
```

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

`vercel.json` の `git.deploymentEnabled` で、自動デプロイは `deploy` ブランチだけに限定しています。作業ブランチへのプッシュではプレビューデプロイも起動しません。この設定は、設定ファイルを含むブランチに適用されます。
`package.json` の `engines.node` で Node.js 24 系を指定しています。
`deploy` ブランチへのマージ・プッシュは、明示的なデプロイ指示がある場合のみ行います。通常の作業では現在の作業ブランチにだけプッシュし、他のブランチにはマージしません。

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
| test1 | jr、ジュニア | https://your-domain.example/quiz/test1 |

追加するときは意味を持たない一意な4〜32文字の英小文字・数字ID、表示名（`displayName`）、画像パス、許容する回答配列を登録します。`public/silhouettes/` の画像と紙の印刷画像を同一にしてください。名前を画像ファイル名・alt・タイトルに使わず、画像のメタデータにも答えを残さないでください。トップページの挑戦ログから対応するクイズへ移動できます。QRはすべて同じ公開ドメインを使用してください。生成・印刷機能は含みません。

照合はNFKC・前後空白除去・英字小文字化・カタカナ→ひらがな変換後の完全一致です。内部の空白除去や部分一致はしません。回答一覧はserver-onlyで保護し、APIは正誤だけを返します。

トップページの挑戦ログには、シルエットに初めて正解した順の新しいものから、メンター名・シルエット画像・各クイズの正解状況を表示します。メンタークイズの正解前でもログから続きへ進めます。「すべて・続きから・クイズも正解」で絞り込めます。未正解のメンターは画面に表示しません。表示名は回答の表記揺れとは別に `displayName` で管理し、保存済みのログにも反映されます。表示名はトップページのクライアントデータに含まれますが、正解配列は渡しません。

シルエット正解後は、そのメンターに関する記述式クイズを表示します。両方のクイズに正解するとそのメンターをクリアし、全メンターの両方の問題に正解すると全問クリアになります。

追加クイズは `mentorQuiz.question` と `mentorQuiz.acceptedAnswers` で編集します。問題文だけを画面へ渡し、正解配列はサーバー内で照合します。現在は動作確認用の仮設定です。公開前に本人の問題・正解に差し替えてください。

| ID | 追加問題 | 正解例 |
| --- | --- | --- |
| a7k2 | 好きな食べ物は？ | カレー、カレーライス |
| b3m8 | 好きなスポーツは？ | サッカー |
| c9p4 | 好きな色は？ | 青、あお、ブルー、blue |
| test1 | 好きな動物は？ | 犬、いぬ |

履歴キーは `silhouette-quiz:v1`。`solvedQuizzes` にシルエット、`solvedMentorQuizzes` に追加クイズの正解を保存します。以前のシルエットの正解履歴はそのまま引き継ぎ、追加クイズから再開できます。現行IDだけを重複なく数えます。履歴が壊れたり保存を拒否された場合は警告し、画面内で続行できます。履歴は同じ端末・ブラウザ・オリジン専用で、利用者による変更が可能です。ランキングや厳密な集計には使えません。

### 動作確認

`npm run lint`、`npm run typecheck`、`npm run build` を実行します。起動後は各QR用パスで、不正解→再回答、表記揺れ、正解後リロード、別問題への移動、シルエット・メンタークイズの全問クリア、不正IDの404を確認してください。ブラウザの開発者ツールでオフライン・localStorage禁止・破損データも確認できます。公開HTML・RSC・クライアントJSには回答配列が含まれないことを確認します。

### 記述式メンタークイズ追加時の検証

- Lint・型チェック・Webpack本番ビルド成功。
- `npm test` は7件成功。追加クイズの正誤・表記揺れ・入力検証、旧履歴の引き継ぎ、二段階の進捗保存を確認しています。
- 起動済みの `http://localhost:3000` に接続し、ページのHTTP 200、両段階のAPIの正誤を確認しました。
- Diaの `/quiz/test1` で `jr` → メンタークイズの自動表示 → `ねこ` で不正解 → リロードで追加クイズから再開 → `いぬ` で正解 → リロード後も両方のクリアを維持、を確認しました。確認操作により、このブラウザの `test1` はクリア済みです。
- 回答画面のUI修正後、起動済みの `localhost:3000` をDiaで確認。デスクトップ表示、iPhone 16相当の393×852、Responsiveの320×420で問題文・入力欄・回答ボタンが収まることを確認しました。高さ500px以下の追加クイズ画面では画像を隠し、回答フォームを優先します。
- モバイル実機・実際のキーボード表示時の描画は未確認です。

### 初期実装時の検証結果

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
