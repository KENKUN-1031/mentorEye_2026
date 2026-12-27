import "server-only";
import { mentorImages, mentorOriginals } from "@/data/mentor-images.generated";

const placeholder = {
  imagePath: "/image-placeholder.svg",
  imageWidth: 600,
  imageHeight: 600,
  thumbnailPath: "/image-placeholder.svg",
  thumbnailWidth: 600,
  thumbnailHeight: 600,
};

export function getMentorImages(sourcePath: string) {
  return mentorImages[sourcePath] ?? placeholder;
}

export function getMentorOriginal(id: string, silhouettePath: string) {
  return mentorOriginals[id] ?? getMentorImages(silhouettePath);
}
