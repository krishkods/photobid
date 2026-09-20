import imageCompression from "browser-image-compression";

const MAX_IMAGE_DIMENSION = 2560;
const MAX_IMAGE_SIZE_MB = 10;

function getImageDimensions(file: File) {
  return new Promise<{ width: number; height: number }>((resolve, reject) => {
    const image = new Image();
    const objectUrl = URL.createObjectURL(file);
    image.onload = () => {
      URL.revokeObjectURL(objectUrl);
      resolve({ width: image.naturalWidth, height: image.naturalHeight });
    };
    image.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      reject(new Error("This image could not be read."));
    };
    image.src = objectUrl;
  });
}

export async function compressImage(
  file: File,
  onProgress: (progress: number) => void,
) {
  const { width, height } = await getImageDimensions(file);
  const longestSide = Math.max(width, height);

  if (file.type === "image/webp" && longestSide <= MAX_IMAGE_DIMENSION) {
    onProgress(100);
    return file;
  }

  const compressed = await imageCompression(file, {
    maxSizeMB: MAX_IMAGE_SIZE_MB,
    maxWidthOrHeight: MAX_IMAGE_DIMENSION,
    useWebWorker: true,
    fileType: "image/webp",
    initialQuality: 0.98,
    preserveExif: false,
    onProgress,
  });

  return compressed.size <= file.size ? compressed : file;
}
