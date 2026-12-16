import { Download, Building2, UserCheck } from "lucide-react";
import { PageBand } from "@/components/ui";

const upcoming = [
  {
    icon: Download,
    title: "Export to CSV",
    body: "Download every kit and loan for reports to HQ and LGU partners.",
  },
  {
    icon: Building2,
    title: "Manage chapters",
    body: "Add a new chapter, change its region or hand it to a new coordinator.",
  },
  {
    icon: UserCheck,
    title: "User roles",
    body: "Admins see everything, coordinators edit their own chapter, viewers only read.",
  },
];

export default function SettingsPage() {
  return (
    <>
      <PageBand title="Settings" lede="These tools are on the way. Here is what each will do." />
      <div className="page grid grid-cols-[repeat(auto-fit,minmax(260px,1fr))] gap-5 pt-8">
        {upcoming.map((item) => (
          <section key={item.title} className="card flex flex-col gap-3">
            <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-violet-tint text-violet-strong">
              <item.icon className="h-6 w-6" strokeWidth={1.9} aria-hidden />
            </span>
            <h2 className="m-0 font-display text-xl font-bold">{item.title}</h2>
            <p className="m-0 text-text-2">{item.body}</p>
            <span className="chip mt-auto self-start bg-muted text-text-muted">Coming soon</span>
          </section>
        ))}
      </div>
    </>
  );
}
