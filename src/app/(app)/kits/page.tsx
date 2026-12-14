import { getKitsWithChapter, getAllChapters } from "@/lib/db/queries";
import { KitTable } from "@/components/kits/kit-table";

export default async function KitsPage() {
  const [kits, chapters] = await Promise.all([
    getKitsWithChapter(),
    getAllChapters(),
  ]);

  return (
    <div className="space-y-5 max-w-6xl">
      <div>
        <h1 className="text-2xl font-extrabold text-[#1a2e28]" style={{ fontFamily: 'Montserrat, system-ui, sans-serif' }}>Kits</h1>
        <p className="text-sm text-[#8a9e98] mt-0.5">Browse and manage all inventory items</p>
      </div>
      <KitTable kits={kits} chapters={chapters} />
    </div>
  );
}
