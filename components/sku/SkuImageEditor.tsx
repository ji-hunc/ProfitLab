"use client";

import { useState } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { uploadSkuImage } from "@/lib/uploadSkuImage";
import { ImagePlus } from "lucide-react";

interface Props {
  skuId: string;
  initialUrl: string | null;
  alt: string;
}

export function SkuImageEditor({ skuId, initialUrl, alt }: Props) {
  const router = useRouter();
  const [url, setUrl] = useState(initialUrl);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleFile(file: File) {
    setBusy(true);
    setError(null);
    try {
      const supabase = createClient();
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error("로그인이 필요합니다");
      const newUrl = await uploadSkuImage(supabase, user.id, file);
      const { error: upErr } = await supabase.from("skus").update({ image_url: newUrl }).eq("id", skuId);
      if (upErr) throw upErr;
      setUrl(newUrl);
      router.refresh();
    } catch (e) {
      setError(e instanceof Error ? e.message : "오류");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="space-y-2">
      <label className="group relative block h-40 w-40 cursor-pointer overflow-hidden rounded-2xl border border-neutral-200 bg-neutral-100 dark:border-neutral-800 dark:bg-neutral-800">
        {url ? (
          <>
            <Image src={url} alt={alt} fill className="object-cover" unoptimized />
            <div className="absolute inset-0 hidden items-center justify-center bg-black/50 text-sm text-white group-hover:flex">
              {busy ? "업로드 중..." : "변경"}
            </div>
          </>
        ) : (
          <div className="flex h-full w-full flex-col items-center justify-center gap-2 text-neutral-500">
            <ImagePlus className="h-8 w-8" />
            <span className="text-sm">{busy ? "업로드 중..." : "이미지 추가"}</span>
          </div>
        )}
        <input
          type="file"
          accept="image/*"
          className="hidden"
          disabled={busy}
          onChange={(e) => {
            const f = e.target.files?.[0];
            if (f) handleFile(f);
          }}
        />
      </label>
      {error && <p className="text-sm text-red-500">{error}</p>}
    </div>
  );
}
