// 暫時措施：Vercel Blob 免費額度用完、存取暫停到 2027/1/9，這段期間上傳一定失敗，
// 而且上傳成功也無法顯示。Blob 恢復後改成 false 即可解封（前後台共用這個開關）。
export const IS_UPLOAD_PAUSED = true;

export const UPLOAD_PAUSED_MESSAGE =
  "圖片空間暫停使用到 2027/1/9，這段期間暫時不能上傳照片。";
