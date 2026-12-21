import { notFound } from "next/navigation";
import QuizExperience from "@/components/QuizExperience";
import { quizzes, quizIds } from "@/data/quizzes.server";
export default async function QuizPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const quiz = quizzes.find(q => q.id === id);
  if (!quiz) notFound();
  return <QuizExperience key={id} ids={quizIds} quiz={{ id: quiz.id, imagePath: quiz.imagePath, mentorQuestion: quiz.mentorQuiz.question }}/>;
}
