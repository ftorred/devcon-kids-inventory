import { notFound } from "next/navigation";
import { getKitById, getAllChapters } from "@/lib/db/queries";
import { KitForm } from "@/components/kits/kit-form";
import { PageBand } from "@/components/ui";
import { updateKit } from "../../actions";

export default async function EditKitPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const [kit, chapters] = await Promise.all([getKitById(id), getAllChapters()]);
  if (!kit) notFound();

  const boundUpdate = async (formData: FormData) => {
    "use server";
    await updateKit(id, formData);
  };

  return (
    <>
      <PageBand
        narrow
        back={{ href: `/kits/${id}`, label: kit.kit_name }}
        eyebrow={kit.kit_code ?? undefined}
        title="Edit kit"
      />
      <div className="page pt-7">
        <KitForm chapters={chapters} kit={kit} action={boundUpdate} submitLabel="Save changes" cancelHref={`/kits/${id}`} />
      </div>
    </>
  );
}
