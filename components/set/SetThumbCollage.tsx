import Image from "next/image";

interface Props {
  images: (string | null)[];
  size?: number;
  alt?: string;
}

export function SetThumbCollage({ images, size = 72, alt = "set" }: Props) {
  const slots = images.slice(0, 4);
  while (slots.length < Math.min(images.length || 1, 1)) slots.push(null);
  const count = slots.length;

  if (count <= 1) {
    const url = slots[0];
    return (
      <div
        className="overflow-hidden rounded-lg bg-neutral-100 dark:bg-neutral-800"
        style={{ width: size, height: size }}
      >
        {url ? <Image src={url} alt={alt} width={size} height={size} className="h-full w-full object-cover" unoptimized /> : null}
      </div>
    );
  }

  // 2: side-by-side, 3-4: 2x2
  const cols = count === 2 ? 2 : 2;
  return (
    <div
      className="grid overflow-hidden rounded-lg bg-neutral-100 dark:bg-neutral-800"
      style={{
        width: size,
        height: size,
        gridTemplateColumns: `repeat(${cols}, 1fr)`,
        gridTemplateRows: count === 2 ? "1fr" : "1fr 1fr",
        gap: 1,
      }}
    >
      {Array.from({ length: count === 2 ? 2 : 4 }).map((_, i) => {
        const url = slots[i] ?? null;
        return (
          <div key={i} className="bg-neutral-200 dark:bg-neutral-700">
            {url ? (
              <Image src={url} alt={`${alt}-${i}`} width={size} height={size} className="h-full w-full object-cover" unoptimized />
            ) : null}
          </div>
        );
      })}
    </div>
  );
}
