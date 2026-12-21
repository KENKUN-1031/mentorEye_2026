import "server-only";
import { mentorImages } from "@/data/mentor-images.generated";

export function getMentorImages(sourcePath: string) {
  const images = mentorImages[sourcePath];
  if (!images) throw new Error(`Mentor image not prepared: ${sourcePath}. Run npm run images:prepare.`);
  return images;
}
