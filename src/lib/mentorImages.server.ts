import "server-only";
import { mentorImages } from "@/data/mentor-images.generated";

const placeholder = {
  imagePath: "/image-placeholder.svg",
  thumbnailPath: "/image-placeholder.svg",
  thumbnailWidth: 600,
  thumbnailHeight: 600,
};

export function getMentorImages(sourcePath: string) {
  return mentorImages[sourcePath] ?? placeholder;
}
