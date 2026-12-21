import "server-only";
export const quizzes = [
  {
    id: "a7k2", imagePath: "/silhouettes/a7k2.svg", acceptedAnswers: ["さくら", "さくら先生"],
    mentorQuiz: { question: "このメンターの好きな食べ物は？", acceptedAnswers: ["カレー", "カレーライス"] },
  },
  {
    id: "b3m8", imagePath: "/silhouettes/b3m8.svg", acceptedAnswers: ["そら", "そら先生"],
    mentorQuiz: { question: "このメンターの好きなスポーツは？", acceptedAnswers: ["サッカー", "さっかー"] },
  },
  {
    id: "c9p4", imagePath: "/silhouettes/c9p4.svg", acceptedAnswers: ["りん", "Rin"],
    mentorQuiz: { question: "このメンターの好きな色は？", acceptedAnswers: ["青", "あお", "青色", "あおいろ", "ブルー", "blue"] },
  },
  {
    id: "test1", imagePath: "/silhouettes/test1.jpg", acceptedAnswers: ["jr", "ジュニア"],
    mentorQuiz: { question: "あるスポーツで中学時代と代表選考会に選ばれたことがあるそのスポーツは？", acceptedAnswers: ["犬", "いぬ", "イヌ"] },
  },
]; // メンター情報・追加クイズの問題と正解は動作確認用。本番の内容へ差し替えてください。
export const quizIds = quizzes.map(({ id }) => id);
