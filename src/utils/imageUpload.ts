export interface CompressedImageResult {
  dataUrl: string;
  sizeKB: number;
  width: number;
  height: number;
}

const MAX_DATA_URL_LENGTH = 210_000;

function readFileAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        resolve(reader.result);
      } else {
        reject(new Error('تعذر قراءة ملف الصورة.'));
      }
    };
    reader.onerror = () => reject(new Error('تعذر قراءة ملف الصورة من الجهاز.'));
    reader.readAsDataURL(file);
  });
}

function loadHtmlImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error('صيغة الصورة غير مدعومة أو الملف تالف.'));
    img.src = src;
  });
}

function renderCompressedJpeg(
  img: HTMLImageElement,
  maxDimension: number,
  quality: number
): { dataUrl: string; width: number; height: number } {
  const ratio = Math.min(1, maxDimension / Math.max(img.width || 1, img.height || 1));
  const width = Math.max(1, Math.round(img.width * ratio));
  const height = Math.max(1, Math.round(img.height * ratio));

  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    throw new Error('المتصفح لا يدعم ضغط الصور حالياً.');
  }

  // Fill with gallery ivory so transparent PNGs become clean JPEG backgrounds
  ctx.fillStyle = '#F9F8F4';
  ctx.fillRect(0, 0, width, height);
  ctx.drawImage(img, 0, 0, width, height);

  return {
    dataUrl: canvas.toDataURL('image/jpeg', quality),
    width,
    height,
  };
}

/**
 * Compresses a photo selected from a phone camera or gallery into a crisp,
 * lightweight JPEG data URL safe for direct storage in Firestore rules (<= 220 KB).
 */
export async function compressPhoneImage(file: File): Promise<CompressedImageResult> {
  if (!file.type.startsWith('image/')) {
    throw new Error('يرجى اختيار ملف صورة صالح (JPG أو PNG أو WebP).');
  }
  if (file.type === 'image/svg+xml') {
    throw new Error('صيغة SVG غير مدعومة لصور الباقات، يرجى اختيار صورة عادية.');
  }
  if (file.size > 15 * 1024 * 1024) {
    throw new Error('حجم الصورة كبير جداً (الحد الأقصى 15 ميجابايت قبل الضغط).');
  }

  const rawSrc = await readFileAsDataUrl(file);
  const img = await loadHtmlImage(rawSrc);

  // Adaptive quality ladder to preserve crisp bouquet detail while staying compact
  const attempts: Array<[number, number]> = [
    [900, 0.78],
    [800, 0.72],
    [720, 0.65],
    [620, 0.58],
    [520, 0.5],
  ];

  for (const [maxDim, quality] of attempts) {
    const result = renderCompressedJpeg(img, maxDim, quality);
    if (result.dataUrl.length <= MAX_DATA_URL_LENGTH) {
      return {
        dataUrl: result.dataUrl,
        sizeKB: Math.round((result.dataUrl.length * 0.75) / 1024),
        width: result.width,
        height: result.height,
      };
    }
  }

  throw new Error('تعذر تصغير الصورة للحجم المناسب، يرجى تجربة صورة أخرى.');
}
