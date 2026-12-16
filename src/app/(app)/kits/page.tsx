import Link from "next/link";
import { getKitsWithChapter, getAllChapters } from "@/lib/db/queries";
import { KitTable } from "@/components/kits/kit-table";
import { PageBand, PlusIcon, plural } from "@/components/ui";

export default async function KitsPage() {
  const [kits, chapters] = await Promise.all([getKitsWithChapter(), getAllChapters()]);

  const total = kits.reduce((s, k) => s + k.quantity, 0);
  const count = (c: string) => kits.filter((k) => k.condition === c).reduce((s, k) => s + k.quantity, 0);
  const good = count("good");
  const repair = count("needs_repair");
  const missing = count("missing_lost");
  const chapterCount = new Set(kits.map((k) => k.chapter_id)).size;

  return (
    <>
      <PageBand
        title={`${plural(total, "kit")} in ${plural(chapterCount, "chapter")}`}
        lede={
          <>
            {good.toLocaleString()} in good shape
            {repair > 0 && (
              <>
                {" · "}
                <span className="font-bold text-coral-on-ink">{repair.toLocaleString()} need repair</span>
              </>
            )}
            {missing > 0 && ` · ${missing.toLocaleString()} missing`}
          </>
        }
        actions={
          <Link href="/kits/new" className="btn btn-primary min-h-12 text-base">
            <PlusIcon /> Add kit
          </Link>
        }
      />
      <div className="page pt-6">
        <KitTable kits={kits} chapters={chapters} />
      </div>
    </>
  );
}
