import { connection } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { notFound } from "next/navigation";
import { KitForm } from "@/components/kits/kit-form";
import { updateKit } from "../../actions";
import type { Kit, Chapter } from "@/lib/types/database";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";

export default async function EditKitPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  await connection();
  const { id } = await params;
  const supabase = await createClient();

  const [{ data: kit }, { data: chapters }] = await Promise.all([
    supabase.from("kits").select("*").eq("id", id).single(),
    supabase.from("chapters").select("*").order("name"),
  ]);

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
        <KitForm
          chapters={(chapters ?? []) as unknown as Chapter[]}
          kit={kit as unknown as Kit}
          action={boundUpdate}
          submitLabel="Save Changes"
        />
      </div>
    </div>
  );
}