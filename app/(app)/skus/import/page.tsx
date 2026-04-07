import { SkuBulkImport } from "@/components/sku/SkuBulkImport";

export default function ImportPage() {
  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <header>
        <h1 className="text-3xl font-semibold tracking-tight">SKU 엑셀 임포트</h1>
        <p className="text-base text-neutral-500">한 번에 여러 SKU를 등록하세요</p>
      </header>
      <SkuBulkImport />
    </div>
  );
}
