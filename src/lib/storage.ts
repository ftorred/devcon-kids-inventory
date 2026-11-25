import { createClient } from "@/lib/supabase/client";

export async function uploadKitPhoto(file: File, kitId: string): Promise<string> {
  const supabase = createClient();
  const ext = file.name.split(".").pop();
  const path = `kits/${kitId}/${Date.now()}.${ext}`;

  const { error } = await supabase.storage.from("kit-photos").upload(path, file);
  if (error) throw error;

  const { data } = supabase.storage.from("kit-photos").getPublicUrl(path);
  return data.publicUrl;
}
