import { notFound } from "next/navigation";
import QuizExperience from "@/components/QuizExperience";
import { quizzes, quizIds } from "@/data/quizzes.server";
import { getMentorImages, getMentorOriginal } from "@/lib/mentorImages.server";

export const dynamicParams = false;
export function generateStaticParams() {
  return quizIds.map(id => ({ id }));
}

export default async function QuizPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const quiz = quizzes.find(q => q.id === id);
  if (!quiz) notFound();
  return <QuizExperience key={id} ids={quizIds} quiz={{ id: quiz.id, image: getMentorImages(quiz.imagePath), originalImage: getMentorOriginal(quiz.id, quiz.imagePath), mentorQuestion: quiz.mentorQuiz.question }}/>;
}
