import { getKitById, getAllChapters } from "@/lib/db/queries";
import { notFound } from "next/navigation";
import { KitForm } from "@/components/kits/kit-form";
import { updateKit } from "../../actions";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";

export default async function EditKitPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const [kit, chapters] = await Promise.all([getKitById(id), getAllChapters()]);
  if (!kit) notFound();

  const boundUpdate = async (formData: FormData) => {
    "use server";
    await updateKit(id, formData);
  };

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <div className="flex items-center gap-3">
        <Link href={`/kits/${id}`} className="text-gray-400 hover:text-gray-600">
          <ArrowLeft className="h-5 w-5" />
        </Link>
        <h1 className="text-2xl font-bold text-gray-900">Edit Kit</h1>
      </div>
      <div className="rounded-xl border border-gray-200 bg-white p-6">
        <KitForm chapters={chapters} kit={kit} action={boundUpdate} submitLabel="Save Changes" />
      </div>
    </div>
  );
}
