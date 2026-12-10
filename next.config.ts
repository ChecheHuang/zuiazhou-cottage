import type { NextConfig } from "next";
import { codeInspectorPlugin } from "code-inspector-plugin";

const nextConfig: NextConfig = {
  images: {
    // 預設 4 小時過期，過期後每種尺寸、格式都會回 Blob 重抓整張原圖，吃光 Blob 流量。
    // Blob 網址帶隨機碼，換圖就是新網址，快取放久不會看到舊圖。
    minimumCacheTTL: 60 * 60 * 24 * 31,
    remotePatterns: [
      {
        protocol: "https",
        hostname: "picsum.photos",
      },
      {
        protocol: "https",
        hostname: "fastly.picsum.photos",
      },
      {
        // 後台上傳的圖片（Vercel Blob）
        protocol: "https",
        hostname: "*.public.blob.vercel-storage.com",
      },
    ],
  },
  experimental: {
    // 看過的動態頁面（後台、/play）在瀏覽器暫存 30 秒，切回去不用重新跟伺服器要。
    // 後台存檔的 Server Action 會呼叫 revalidatePath，暫存會一併清掉，不會看到舊資料。
    staleTimes: {
      dynamic: 30,
    },
  },
  turbopack: {},
  webpack: (config, { dev }) => {
    if (dev) {
      config.plugins.push(codeInspectorPlugin({ bundler: "webpack" }));
    }
    return config;
  },
};

export default nextConfig;
