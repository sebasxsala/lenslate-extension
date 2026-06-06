import type { OcrBlock } from "../../shared/types";

const MIN_CONFIDENCE = 30;
const MERGE_LINE_GAP = 8;

export function filterOcrBlocks(blocks: OcrBlock[]): OcrBlock[] {
  return blocks.filter(
    (block) =>
      block.text.trim().length > 0 &&
      block.bbox.width > 0 &&
      block.bbox.height > 0 &&
      block.confidence >= MIN_CONFIDENCE,
  );
}

/** Merge blocks on nearby horizontal lines when gap is small. */
export function mergeNearbyBlocks(blocks: OcrBlock[]): OcrBlock[] {
  if (blocks.length <= 1) {
    return blocks;
  }

  const sorted = [...blocks].sort((a, b) => a.bbox.y - b.bbox.y || a.bbox.x - b.bbox.x);
  const merged: OcrBlock[] = [];

  for (const block of sorted) {
    const last = merged.at(-1);
    if (!last) {
      merged.push({ ...block });
      continue;
    }

    const sameLine =
      Math.abs(last.bbox.y - block.bbox.y) <= MERGE_LINE_GAP &&
      Math.abs(last.bbox.y + last.bbox.height - (block.bbox.y + block.bbox.height)) <= MERGE_LINE_GAP;
    const closeHorizontally = block.bbox.x - (last.bbox.x + last.bbox.width) <= MERGE_LINE_GAP * 3;

    if (sameLine && closeHorizontally) {
      last.text = `${last.text} ${block.text}`.trim();
      last.confidence = Math.min(last.confidence, block.confidence);
      last.bbox = {
        x: Math.min(last.bbox.x, block.bbox.x),
        y: Math.min(last.bbox.y, block.bbox.y),
        width: Math.max(last.bbox.x + last.bbox.width, block.bbox.x + block.bbox.width) - Math.min(last.bbox.x, block.bbox.x),
        height: Math.max(last.bbox.y + last.bbox.height, block.bbox.y + block.bbox.height) - Math.min(last.bbox.y, block.bbox.y),
      };
      continue;
    }

    merged.push({ ...block });
  }

  return merged;
}

export function normalizeOcrBlocks(blocks: OcrBlock[]): OcrBlock[] {
  return mergeNearbyBlocks(filterOcrBlocks(blocks));
}
