// Web App Manifest – cho phép "cài đặt" website như ứng dụng trên điện thoại/máy tính (PWA).
export default function manifest() {
  return {
    name: "GameZone – PC Gaming & Máy chơi game",
    short_name: "GameZone",
    description: "Cửa hàng PC gaming, laptop, máy chơi game, linh kiện và đĩa game.",
    start_url: "/",
    display: "standalone",
    background_color: "#f9fafb",
    theme_color: "#e11d48",
    lang: "vi",
    icons: [
      { src: "/icon-192.png", sizes: "192x192", type: "image/png" },
      { src: "/icon-512.png", sizes: "512x512", type: "image/png" },
      { src: "/icon-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
  };
}
