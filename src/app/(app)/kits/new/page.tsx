import { getAllChapters } from "@/lib/db/queries";
import { KitForm } from "@/components/kits/kit-form";
import { PageBand } from "@/components/ui";
import { createKit } from "../actions";

export default async function NewKitPage() {
  const chapters = await getAllChapters();

  return (
    <>
      <PageBand
        narrow
        back={{ href: "/kits", label: "All kits" }}
        title="Add a kit"
        lede="Record a kit once. Loans and repairs then attach to it."
      />
      <div className="page pt-7">
        <KitForm chapters={chapters} action={createKit} submitLabel="Save kit" />
      </div>
    </>
  );
}
