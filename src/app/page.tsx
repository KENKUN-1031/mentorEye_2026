import QuizExperience from "@/components/QuizExperience";
import { quizIds } from "@/data/quizzes.server";
export default function Home() { return <QuizExperience ids={quizIds}/>; }
