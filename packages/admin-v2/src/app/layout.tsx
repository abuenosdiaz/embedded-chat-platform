import type { Metadata } from "next";
import "./globals.css";
import { Sidebar } from "@/components/Sidebar";
import { SessionProvider } from "@/components/SessionProvider";

export const metadata: Metadata = {
  title: "SERA Admin",
  description: "SERA Platform Admin",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="flex min-h-screen bg-slate-50">
        <SessionProvider>
          <Sidebar />
          <main className="flex-1 overflow-auto">{children}</main>
        </SessionProvider>
      </body>
    </html>
  );
}
