// 後台上傳前在瀏覽器縮圖：手機原圖動輒 15～30 MB，直接放上 Blob 會讓
// next/image 每次回源都抓整張原圖，吃光 Blob 流量額度。
const MAX_EDGE = 2000;
const JPEG_QUALITY = 0.82;

type Size = { width: number; height: number };

// 等比例縮到長邊不超過 maxEdge；本來就夠小的不放大
const fitWithin = ({
  size,
  maxEdge,
}: {
  size: Size;
  maxEdge: number;
}): Size => {
  const scale = Math.min(1, maxEdge / Math.max(size.width, size.height));
  return {
    width: Math.round(size.width * scale),
    height: Math.round(size.height * scale),
  };
};

// PNG 可能有透明背景，保留格式只縮尺寸；其他一律轉 JPEG
const outputTypeOf = (inputType: string) =>
  inputType === "image/png" ? "image/png" : "image/jpeg";

const canvasToBlob = (canvas: HTMLCanvasElement, type: string) =>
  new Promise<Blob>((resolve, reject) =>
    canvas.toBlob(
      (blob) => (blob ? resolve(blob) : reject(new Error("圖片壓縮失敗"))),
      type,
      type === "image/jpeg" ? JPEG_QUALITY : undefined,
    ),
  );

const renameExt = (name: string, type: string) =>
  `${name.replace(/\.[^.]+$/, "")}.${type === "image/png" ? "png" : "jpg"}`;

export const compressImage = async (file: File): Promise<File> => {
  // from-image：依 EXIF 轉正方向。輸出的檔案不含 EXIF，方向一定要在這裡先轉好
  const bitmap = await createImageBitmap(file, {
    imageOrientation: "from-image",
  });
  const size = fitWithin({ size: bitmap, maxEdge: MAX_EDGE });
  const type = outputTypeOf(file.type);

  const canvas = document.createElement("canvas");
  canvas.width = size.width;
  canvas.height = size.height;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("瀏覽器不支援圖片壓縮");
  // JPEG 沒有透明度，先鋪白底，避免透明的 WebP／AVIF 變成黑底
  if (type === "image/jpeg") {
    ctx.fillStyle = "#fff";
    ctx.fillRect(0, 0, size.width, size.height);
  }
  ctx.drawImage(bitmap, 0, 0, size.width, size.height);
  bitmap.close();

  const blob = await canvasToBlob(canvas, type);
  // 原圖本來就很小時，重新編碼可能反而變大，那就用原檔
  if (blob.size >= file.size) return file;

  return new File([blob], renameExt(file.name, type), {
    type,
    lastModified: file.lastModified,
  });
};
