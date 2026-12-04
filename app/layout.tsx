// src/app/layout.tsx
import "./globals.css";

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="zh-CN">
      <body className="bg-amber-50/30 text-slate-800 antialiased selection:bg-amber-200">{children}</body>
    </html>
  );
}
