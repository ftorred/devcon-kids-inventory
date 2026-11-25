import { connection } from "next/server";
import { createClient } from "@/lib/supabase/server";
import Link from "next/link";
import type { Chapter, Kit } from "@/lib/types/database";
import { Building2, MapPin, Package } from "lucide-react";

export default async function ChaptersPage() {
  await connection();
  const supabase = await createClient();

  const [{ data: chapters }, { data: kits }] = await Promise.all([
    supabase.from("chapters").select("*").order("name"),
    supabase.from("kits").select("chapter_id, quantity"),
  ]);

  const typedChapters = (chapters ?? []) as unknown as Chapter[];
  const typedKits = (kits ?? []) as unknown as Pick<Kit, "chapter_id" | "quantity">[];

  const chapterKitCounts = new Map<string, number>();
  typedKits.forEach((k) => {
    chapterKitCounts.set(
      k.chapter_id,
      (chapterKitCounts.get(k.chapter_id) ?? 0) + k.quantity
    );
  });

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-gray-900">Chapters</h1>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {typedChapters.map((ch) => (
          <Link
            key={ch.id}
            href={`/chapters/${ch.id}`}
            className="rounded-xl border border-gray-200 bg-white p-5 transition-shadow hover:shadow-md"
          >
            <div className="flex items-start justify-between">
              <div>
                <div className="flex items-center gap-2">
                  <Building2 className="h-5 w-5 text-emerald-600" />
                  <h3 className="font-semibold text-gray-900">{ch.name}</h3>
                  {ch.is_hq && (
                    <span className="rounded-full bg-emerald-100 px-2 py-0.5 text-xs font-medium text-emerald-700">
                      HQ
                    </span>
                  )}
                </div>
                {ch.region && (
                  <div className="mt-1 flex items-center gap-1 text-sm text-gray-500">
                    <MapPin className="h-3.5 w-3.5" />
                    {ch.region}
                  </div>
                )}
              </div>
              <div className="flex items-center gap-1 text-sm text-gray-600">
                <Package className="h-4 w-4" />
                <span className="font-medium">{chapterKitCounts.get(ch.id) ?? 0}</span>
              </div>
            </div>
            {ch.coordinator_name && (
              <p className="mt-3 text-xs text-gray-400">
                Coordinator: {ch.coordinator_name}
              </p>
            )}
          </Link>
        ))}
      </div>
    </div>
  );
}