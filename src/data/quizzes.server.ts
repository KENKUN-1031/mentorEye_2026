import "server-only";
export const quizzes = [
  { id: "a7k2", imagePath: "/silhouettes/a7k2.svg", acceptedAnswers: ["さくら", "さくら先生"] },
  { id: "b3m8", imagePath: "/silhouettes/b3m8.svg", acceptedAnswers: ["そら", "そら先生"] },
  { id: "c9p4", imagePath: "/silhouettes/c9p4.svg", acceptedAnswers: ["りん", "Rin"] },
  { id: "test1", imagePath: "/silhouettes/test1.jpg", acceptedAnswers: ["jr", "ジュニア"] },
]; // 開発用ダミー。本番のメンター情報へ差し替えてください。
export const quizIds = quizzes.map(({ id }) => id);
