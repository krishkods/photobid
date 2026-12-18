// import imageCompression from "browser-image-compression";

// const MAX_IMAGE_DIMENSION = 2560;
// const MAX_IMAGE_SIZE_MB = 10;

// function getImageDimensions(file: File) {
//   return new Promise<{ width: number; height: number }>((resolve, reject) => {
//     const image = new Image();
//     const objectUrl = URL.createObjectURL(file);
//     image.onload = () => {
//       URL.revokeObjectURL(objectUrl);
//       resolve({ width: image.naturalWidth, height: image.naturalHeight });
//     };
//     image.onerror = () => {
//       URL.revokeObjectURL(objectUrl);
//       reject(new Error("This image could not be read."));
//     };
//     image.src = objectUrl;
//   });
// }

// export async function compressImage(
//   file: File,
//   onProgress: (progress: number) => void,
// ) {
//   const { width, height } = await getImageDimensions(file);
//   const longestSide = Math.max(width, height);

//   if (file.type === "image/webp" && longestSide <= MAX_IMAGE_DIMENSION) {
//     onProgress(100);
//     return file;
//   }

//   const compressed = await imageCompression(file, {
//     maxSizeMB: MAX_IMAGE_SIZE_MB,
//     maxWidthOrHeight: MAX_IMAGE_DIMENSION,
//     useWebWorker: true,
//     fileType: "image/webp",
//     initialQuality: 0.98,
//     preserveExif: false,
//     onProgress,
//   });

//   return compressed.size <= file.size ? compressed : file;
// }


import imageCompression from "browser-image-compression";

const MAX_IMAGE_DIMENSION = 1600;

const IDEAL_SIZE_BYTES = 100 * 1024; // 100 KB
const GOOD_SIZE_BYTES = 300 * 1024;  // 300 KB
const MAX_SIZE_BYTES = 1 * 1024 * 1024; // 1 MB

const START_QUALITY = 0.85;
const MIN_QUALITY = 0.55;

function getImageDimensions(file: File) {
  return new Promise<{ width: number; height: number }>(
    (resolve, reject) => {
      const image = new Image();
      const objectUrl = URL.createObjectURL(file);

      image.onload = () => {
        URL.revokeObjectURL(objectUrl);

        resolve({
          width: image.naturalWidth,
          height: image.naturalHeight,
        });
      };

      image.onerror = () => {
        URL.revokeObjectURL(objectUrl);
        reject(new Error("This image could not be read."));
      };

      image.src = objectUrl;
    }
  );
}

async function compressAtQuality(
  file: File,
  quality: number,
  onProgress: (progress: number) => void
) {
  return imageCompression(file, {
    maxWidthOrHeight: MAX_IMAGE_DIMENSION,
    maxSizeMB: 1,
    useWebWorker: true,
    fileType: "image/webp",
    initialQuality: quality,
    preserveExif: false,
    onProgress,
  });
}

export async function compressImage(
  file: File,
  onProgress: (progress: number) => void
) {
  const { width, height } = await getImageDimensions(file);
  const longestSide = Math.max(width, height);

  // Already optimized.
  if (
    file.type === "image/webp" &&
    longestSide <= MAX_IMAGE_DIMENSION &&
    file.size <= GOOD_SIZE_BYTES
  ) {
    onProgress(100);
    return file;
  }

  let quality = START_QUALITY;

  let compressed = await compressAtQuality(
    file,
    quality,
    onProgress
  );

  // Already excellent.
  if (compressed.size <= IDEAL_SIZE_BYTES) {
    return compressed;
  }

  /*
   * Keep reducing quality while:
   *
   * 1. We haven't reached 100 KB
   * 2. Quality is still acceptable
   *
   * If we get a good-looking image around 100–300 KB,
   * that's completely fine.
   */
  while (
    compressed.size > IDEAL_SIZE_BYTES &&
    quality > MIN_QUALITY
  ) {
    quality -= 0.05;

    compressed = await compressAtQuality(
      file,
      quality,
      onProgress
    );

    // Once we're below 300 KB, we already have
    // a reasonably small image.
    if (
      compressed.size <= GOOD_SIZE_BYTES &&
      quality <= 0.65
    ) {
      break;
    }
  }

  /*
   * Absolute 1 MB safety limit.
   *
   * browser-image-compression's maxSizeMB should already
   * enforce this, but keep the check here.
   */
  if (compressed.size > MAX_SIZE_BYTES) {
    compressed = await compressAtQuality(
      file,
      MIN_QUALITY,
      onProgress
    );
  }

  // Never make the file larger than the original.
  if (compressed.size >= file.size) {
    return file;
  }

  return compressed;
}