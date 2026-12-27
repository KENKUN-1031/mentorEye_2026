import QuizHistory from "@/components/QuizHistory";
import { quizzes, quizIds } from "@/data/quizzes.server";
import { getMentorOriginal } from "@/lib/mentorImages.server";

export default function Home() {
  return <QuizHistory ids={quizIds} mentors={quizzes.map(({ id, displayName, imagePath }) => {
    const image = getMentorOriginal(id, imagePath);
    return { id, displayName, imagePath: image.thumbnailPath, imageWidth: image.thumbnailWidth, imageHeight: image.thumbnailHeight };
  })}/>;
}
