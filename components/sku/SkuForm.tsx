"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useForm, Controller } from "react-hook-form";
import { NumberInput } from "@/components/ui/NumberInput";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { createClient } from "@/lib/supabase/client";
import { uploadSkuImage } from "@/lib/uploadSkuImage";
import type { Platform } from "@/lib/types";
import { CATEGORY_LABELS, CATEGORY_ORDER } from "@/lib/categories";

const schema = z.object({
  name: z.string().min(1, "이름을 입력하세요"),
  sku_code: z.string().optional(),
  cost_usd: z.number().min(0),
  sale_price: z.number().int().min(0),
  stock: z.number().int().min(0),
  category: z.enum(["regular", "deluxe_sample", "sachet_sample", "tester", "posm"]),
  default_platform_id: z.string().optional(),
  memo: z.string().optional(),
});
type FormValues = z.infer<typeof schema>;

export function SkuForm({ platforms }: { platforms: Platform[] }) {
  const router = useRouter();
  const supabase = createClient();
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const {
    register,
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: { cost_usd: 0, sale_price: 0, stock: 0, category: "regular" },
  });

  async function onSubmit(values: FormValues) {
    setSubmitting(true);
    setError(null);
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error("로그인이 필요합니다");

      const image_url = imageFile ? await uploadSkuImage(supabase, user.id, imageFile) : null;

      const { error: insErr } = await supabase.from("skus").insert({
        ...values,
        default_platform_id: values.default_platform_id || null,
        sku_code: values.sku_code || null,
        memo: values.memo || null,
        image_url,
        user_id: user.id,
      });
      if (insErr) throw insErr;
      router.push("/skus");
      router.refresh();
    } catch (e) {
      setError(e instanceof Error ? e.message : "알 수 없는 오류");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-5 rounded-2xl border border-neutral-200 bg-white p-8 dark:border-neutral-800 dark:bg-neutral-900">
      <Field label="이름" error={errors.name?.message}>
        <input {...register("name")} className={inputCls} />
      </Field>
      <Field label="SKU 코드 (선택)">
        <input {...register("sku_code")} className={inputCls} />
      </Field>
      <div className="grid grid-cols-2 gap-4">
        <Field label="원가 (USD)">
          <Controller
            control={control}
            name="cost_usd"
            render={({ field }) => (
              <NumberInput value={field.value} onChange={field.onChange} decimal className={inputCls} />
            )}
          />
        </Field>
        <Field label="판매가 (원)">
          <Controller
            control={control}
            name="sale_price"
            render={({ field }) => (
              <NumberInput value={field.value} onChange={field.onChange} className={inputCls} />
            )}
          />
        </Field>
      </div>
      <div className="grid grid-cols-2 gap-4">
        <Field label="카테고리">
          <select {...register("category")} className={inputCls}>
            {CATEGORY_ORDER.map((c) => (
              <option key={c} value={c}>
                {CATEGORY_LABELS[c]}
              </option>
            ))}
          </select>
        </Field>
        <Field label="재고">
          <input type="number" {...register("stock", { valueAsNumber: true })} className={inputCls} />
        </Field>
      </div>
      <div className="grid grid-cols-1 gap-4">
        <Field label="기본 플랫폼">
          <select {...register("default_platform_id")} className={inputCls}>
            <option value="">선택 안 함</option>
            {platforms.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name} ({(p.fee_rate * 100).toFixed(1)}%)
              </option>
            ))}
          </select>
        </Field>
      </div>
      <Field label="이미지 (선택, 나중에 추가 가능)">
        <input
          type="file"
          accept="image/*"
          onChange={(e) => setImageFile(e.target.files?.[0] ?? null)}
          className="text-base"
        />
      </Field>
      <Field label="메모">
        <textarea {...register("memo")} rows={3} className={inputCls} />
      </Field>

      {error && <p className="text-base text-red-500">{error}</p>}

      <button
        type="submit"
        disabled={submitting}
        className="w-full rounded-lg bg-neutral-900 px-4 py-3 text-base font-medium text-white hover:bg-neutral-700 disabled:opacity-50 dark:bg-white dark:text-neutral-900 dark:hover:bg-neutral-200"
      >
        {submitting ? "저장 중..." : "저장"}
      </button>
    </form>
  );
}

const inputCls =
  "w-full rounded-lg border border-neutral-300 bg-transparent px-3 py-2 text-base outline-none focus:border-neutral-900 dark:border-neutral-700 dark:focus:border-white";

function Field({ label, error, children }: { label: string; error?: string; children: React.ReactNode }) {
  return (
    <div className="space-y-1">
      <label className="block text-sm font-medium text-neutral-600 dark:text-neutral-400">{label}</label>
      {children}
      {error && <p className="text-sm text-red-500">{error}</p>}
    </div>
  );
}
