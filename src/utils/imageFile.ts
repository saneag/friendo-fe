import { toast } from 'react-toastify';

export const ACCEPTED_IMAGE_TYPES = [
  'image/jpeg',
  'image/png',
  'image/gif',
  'image/webp',
];
export const MAX_IMAGE_BYTES = 5 * 1024 * 1024;

/** Checks an image before upload and tells the user why it was refused. */
export const isAcceptableImage = (file: File): boolean => {
  if (!ACCEPTED_IMAGE_TYPES.includes(file.type)) {
    toast.error('Only JPEG, PNG, GIF and WebP images are allowed.');
    return false;
  }
  if (file.size > MAX_IMAGE_BYTES) {
    toast.error('The image is too large. Choose one under 5 MB.');
    return false;
  }
  return true;
};
