export const coverAssets = {
  'field-notebook': { width: 1024, height: 506 },
  'mountain-valley': { width: 900, height: 600 },
  'reading-window': { width: 1024, height: 512 },
  'river-bridge': { width: 1024, height: 509 },
} as const;

export type CoverName = keyof typeof coverAssets;

const variantLadder = [96, 160, 256, 360, 540, 768, 1024];

export function isCoverName(name: string): name is CoverName {
  return name in coverAssets;
}

export function coverNameFromSource(src: string): CoverName | undefined {
  const name =
    src
      .split('/')
      .pop()
      ?.replace(/\.[^.]+$/, '') ?? '';
  return isCoverName(name) ? name : undefined;
}

export function assertCoverName(src: string, label: string): CoverName {
  const name = coverNameFromSource(src);
  if (!name) throw new Error(`Unknown cover "${src}" in ${label}`);
  return name;
}

export function coverVariantWidths(name: CoverName): number[] {
  const { width } = coverAssets[name];
  const widths = variantLadder.filter((candidate) => candidate < width);
  return [...widths, width];
}

export function coverVariant(name: CoverName, width: number): string {
  return `/media/covers/${name}-${width}.webp`;
}

export function coverSource(name: CoverName): string {
  const { width } = coverAssets[name];
  return coverVariant(name, width);
}

export function coverOg(name: CoverName): {
  url: string;
  width: number;
  height: number;
} {
  const { width, height } = coverAssets[name];
  const scale = Math.min(1, width / 1200, height / 630);
  return {
    url: `/media/og/${name}.jpg`,
    width: Math.max(1, Math.floor(1200 * scale)),
    height: Math.max(1, Math.floor(630 * scale)),
  };
}
