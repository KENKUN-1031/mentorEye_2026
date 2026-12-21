import MentorCollection from "@/components/MentorCollection";
import { quizzes, quizIds } from "@/data/quizzes.server";

export default function Home() {
  return <MentorCollection ids={quizIds} mentors={quizzes.map(({ id, imagePath }) => ({ id, imagePath }))}/>;
}
