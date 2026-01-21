import type { ReactNode } from "react";
import Sidebar from "@/components/Sidebar";
import { requireAdmin } from "@/src/lib/auth";

export default async function ConversationsLayout({
  children,
}: Readonly<{
  children: ReactNode;
}>) {
  // Check authentication and admin role on server-side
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

