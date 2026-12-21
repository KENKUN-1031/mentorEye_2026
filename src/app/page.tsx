import MentorCollection from "@/components/MentorCollection";
import { quizzes, quizIds } from "@/data/quizzes.server";
import { getMentorImages } from "@/lib/mentorImages.server";

export default function Home() {
  return <MentorCollection ids={quizIds} mentors={quizzes.map(({ id, imagePath }) => {
    const image = getMentorImages(imagePath);
    return { id, imagePath: image.thumbnailPath, imageWidth: image.thumbnailWidth, imageHeight: image.thumbnailHeight };
  })}/>;
}
