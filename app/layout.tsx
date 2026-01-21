import type { Metadata } from "next";
import type { ReactNode } from "react";
import "./globals.css";
import { AuthProvider } from "@/contexts/AuthContext";
import { Toaster } from "sonner";
import { SupportChatProvider } from "@/src/contexts/SupportChatContext";

export const metadata: Metadata = {
  title: "Sendo Dashboard",
  description: "Sendo Dashboard Application",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: ReactNode;
}>) {
  return (
    <html lang="en">
      <body>
        <AuthProvider>
          < SupportChatProvider>
          {children}
          <Toaster position="top-right" />
          </SupportChatProvider>
        </AuthProvider>
      </body>
    </html>
  );
}

