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
    <div className="space-y-5 max-w-6xl">
      <div>
        <h1 className="text-2xl font-extrabold text-[#1a2e28]" style={{ fontFamily: 'Montserrat, system-ui, sans-serif' }}>Kits</h1>
        <p className="text-sm text-[#8a9e98] mt-0.5">Browse and manage all inventory items</p>
      </div>
      <KitTable
        kits={(kits ?? []) as unknown as Kit[]}
        chapters={(chapters ?? []) as unknown as Chapter[]}
      />
    </div>
  );
}