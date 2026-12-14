import { getAllChapters } from "@/lib/db/queries";
import { KitForm } from "@/components/kits/kit-form";
import { createKit } from "../actions";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";

export default async function NewKitPage() {
  const chapters = await getAllChapters();

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <div className="flex items-center gap-3">
        <Link href="/kits" className="text-gray-400 hover:text-gray-600">
          <ArrowLeft className="h-5 w-5" />
        </Link>
        <h1 className="text-2xl font-bold text-gray-900">Add Kit</h1>
      </div>
      <div className="rounded-xl border border-gray-200 bg-white p-6">
        <KitForm chapters={chapters} action={createKit} submitLabel="Add Kit" />
      </div>
    </div>
  );
}
