import type { ReactNode } from "react";
import Sidebar from "@/components/Sidebar";
import { requireAdmin } from "@/src/lib/auth";

export default async function SettingsLayout({
  children,
}: Readonly<{
  children: ReactNode;
}>) {
  // await requireAdmin();
  return (
    <div className="flex h-screen bg-gray-100">
      <Sidebar />
      <main className="flex-1 overflow-y-auto">
        {children}
      </main>
    </div>
  );
}

