import { auth } from "@/lib/auth";
import { redirect } from "next/navigation";
import { Sidebar } from "@/components/sidebar";

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const session = await auth();
  if (!session?.user) redirect("/login");

  return (
    <div className="flex h-screen" style={{ background: '#f8faf9' }}>
      <Sidebar user={session.user} />
      <main className="flex-1 overflow-y-auto p-5 pt-16 md:p-8 md:pt-8">{children}</main>
    </div>
  );
}
