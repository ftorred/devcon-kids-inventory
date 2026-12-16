import { auth } from "@/lib/auth";
import { redirect } from "next/navigation";
import { Sidebar } from "@/components/sidebar";

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const session = await auth();
  if (!session?.user) redirect("/login");

  return (
    <div className="flex min-h-screen flex-col bg-surface md:flex-row">
      <Sidebar user={session.user} />
      <main className="min-w-0 flex-1">{children}</main>
    </div>
  );
}
