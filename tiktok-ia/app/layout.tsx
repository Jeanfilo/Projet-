import "./style.css";

export const metadata = { title: "Vidéos TikTok IA" };
export const viewport = { width: "device-width", initialScale: 1, themeColor: "#111" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="fr">
      <body>{children}</body>
    </html>
  );
}
