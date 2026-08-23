import { SessionProvider } from "next-auth/react";
import AdminSidebar from "@/components/admin/AdminSidebar";

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <SessionProvider>
      <div className="min-h-screen bg-gray-100">
        <AdminSidebar />
        <main className="md:ml-56 pt-14 md:pt-0">
          <div className="p-6">{children}</div>
        </main>
      </div>
    </SessionProvider>
  );
}
