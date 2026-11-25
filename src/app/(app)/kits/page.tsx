import { connection } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { KitTable } from "@/components/kits/kit-table";
import type { Kit, Chapter } from "@/lib/types/database";

export default async function KitsPage() {
  await connection();
  const supabase = await createClient();

  const [{ data: kits }, { data: chapters }] = await Promise.all([
    supabase.from("kits").select("*, chapter:chapters(name)").order("kit_name"),
    supabase.from("chapters").select("*").order("name"),
  ]);

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold text-gray-900">Kits</h1>
      <KitTable
        kits={(kits ?? []) as unknown as Kit[]}
        chapters={(chapters ?? []) as unknown as Chapter[]}
      />
    </div>
  );
}