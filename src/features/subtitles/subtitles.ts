import type { ImageSubtitleCue, SubtitleCue, SubtitleStyle } from '../../shared/types';

const defaultStyle: SubtitleStyle = {
  alignment: 'BottomCenter',
  italic: false,
  bold: false,
  color: null,
};

export function parseSubtitleCues(text: string): SubtitleCue[] {
  const normalized = text.replace(/\r\n/g, '\n').replace(/\r/g, '\n');
  return normalized
    .split(/\n\n+/)
    .map((block) => {
      const lines = block
        .split('\n')
        .map((line) => line.trim())
        .filter((line) => line && line !== 'WEBVTT');
      const timingIndex = lines.findIndex((line) => line.includes('-->'));
      if (timingIndex < 0) return null;
      const timing = lines[timingIndex];
      const start = cueTimeMs(timing.split('-->')[0]?.trim() ?? '');
      const end = cueTimeMs((timing.split('-->')[1] ?? '').trim().split(/\s+/)[0] ?? '');
      if (start == null || end == null) return null;
      const cueText = lines.slice(timingIndex + 1).join('\n').replace(/<[^>]+>/g, '').trim();
      return cueText ? { startMs: start, endMs: end, text: cueText, style: defaultStyle } : null;
    })
    .filter((cue): cue is SubtitleCue => cue != null);
}

export async function parsePgsSubtitle(
  bytes: Uint8Array,
  fallbackWidth: number | null,
  fallbackHeight: number | null,
  minStartMs = 0,
  maxEndMs = Number.POSITIVE_INFINITY,
): Promise<ImageSubtitleCue[]> {
  if (bytes.length < 13 || bytes[0] !== 0x50 || bytes[1] !== 0x47) {
    throw new Error('Response is not PGS/SUP data');
  }
  return new PgsParser(bytes, fallbackWidth, fallbackHeight, minStartMs, maxEndMs).parse();
}

function cueTimeMs(text: string): number | null {
  const match = text.match(/(?:(\d+):)?(\d{1,2}):(\d{1,2})[,.](\d{1,3})/);
  if (!match) return null;
  const hours = Number(match[1] ?? 0);
  const minutes = Number(match[2]);
  const seconds = Number(match[3]);
  const millis = Number(match[4].padEnd(3, '0'));
  return ((hours * 60 + minutes) * 60 + seconds) * 1000 + millis;
}

interface PgsComposition {
  startMs: number;
  planeWidth: number;
  planeHeight: number;
  paletteId: number;
  objects: PgsCompositionObject[];
}

interface PgsCompositionObject {
  objectId: number;
  x: number;
  y: number;
}

interface PgsObjectData {
  width: number;
  height: number;
  rle: Uint8Array;
}

interface PgsRenderedObject {
  rgba: Uint8ClampedArray;
  x: number;
  y: number;
  width: number;
  height: number;
}

interface PgsDisplaySet {
  startMs: number;
  planeWidth: number;
  planeHeight: number;
  objects: PgsRenderedObject[];
}

class PgsObjectBuilder {
  private readonly rle: Uint8Array;
  private offset = 0;

  constructor(
    readonly width: number,
    readonly height: number,
    private readonly expectedLength: number,
  ) {
    this.rle = new Uint8Array(expectedLength);
  }

  append(value: number): void {
    if (this.offset < this.expectedLength) {
      this.rle[this.offset] = value;
      this.offset += 1;
    }
  }

  isComplete(): boolean {
    return this.offset >= this.expectedLength;
  }

  rleData(): Uint8Array {
    return this.rle.subarray(0, this.offset);
  }
}

class PgsParser {
  private readonly palettes = new Map<number, number[][]>();
  private readonly objectBuilders = new Map<number, PgsObjectBuilder>();
  private readonly objects = new Map<number, PgsObjectData>();
  private readonly displaySets: PgsDisplaySet[] = [];
  private currentComposition: PgsComposition | null = null;

  constructor(
    private readonly bytes: Uint8Array,
    private readonly fallbackWidth: number | null,
    private readonly fallbackHeight: number | null,
    private readonly minStartMs: number,
    private readonly maxEndMs: number,
  ) {}

  async parse(): Promise<ImageSubtitleCue[]> {
    let offset = 0;
    while (offset + 13 <= this.bytes.length) {
      if (this.byteAt(offset) !== 0x50 || this.byteAt(offset + 1) !== 0x47) {
        offset += 1;
        continue;
      }
      const ptsMs = Math.floor(this.readUInt32(offset + 2) / 90);
      const segmentType = this.byteAt(offset + 10);
      const segmentLength = this.readUInt16(offset + 11);
      const dataStart = offset + 13;
      const dataEnd = dataStart + segmentLength;
      if (dataEnd > this.bytes.length) break;
      if (ptsMs > this.maxEndMs + 5000 && this.displaySets.length > 0) break;
      if (segmentType === 0x16) this.parsePresentationComposition(dataStart, dataEnd, ptsMs);
      if (segmentType === 0x14) this.parsePalette(dataStart, dataEnd);
      if (segmentType === 0x15) this.parseObject(dataStart, dataEnd);
      if (segmentType === 0x80) this.finishDisplaySet(ptsMs);
      offset = dataEnd;
    }
    this.finishDisplaySet(this.currentComposition?.startMs ?? 0);
    return this.buildCues();
  }

  private parsePresentationComposition(start: number, end: number, ptsMs: number): void {
    if (end - start < 11) return;
    const planeWidth = this.readUInt16(start) || this.fallbackWidth || 1920;
    const planeHeight = this.readUInt16(start + 2) || this.fallbackHeight || 1080;
    const paletteId = this.byteAt(start + 9);
    const objectCount = this.byteAt(start + 10);
    const objects: PgsCompositionObject[] = [];
    let offset = start + 11;
    for (let index = 0; index < objectCount; index += 1) {
      if (offset + 8 > end) return;
      const objectId = this.readUInt16(offset);
      const cropped = (this.byteAt(offset + 3) & 0x80) !== 0;
      const x = this.readUInt16(offset + 4);
      const y = this.readUInt16(offset + 6);
      objects.push({ objectId, x, y });
      offset += cropped ? 16 : 8;
    }
    this.currentComposition = { startMs: ptsMs, planeWidth, planeHeight, paletteId, objects };
  }

  private parsePalette(start: number, end: number): void {
    if (end - start < 2) return;
    const paletteId = this.byteAt(start);
    const palette = this.palettes.get(paletteId) ?? Array.from({ length: 256 }, () => [0, 0, 0, 0]);
    this.palettes.set(paletteId, palette);
    let offset = start + 2;
    while (offset + 4 < end) {
      const index = this.byteAt(offset);
      palette[index] = yCrCbToRgba(this.byteAt(offset + 1), this.byteAt(offset + 2), this.byteAt(offset + 3), this.byteAt(offset + 4));
      offset += 5;
    }
  }

  private parseObject(start: number, end: number): void {
    if (end - start < 4) return;
    const objectId = this.readUInt16(start);
    const sequenceFlag = this.byteAt(start + 3);
    const first = (sequenceFlag & 0x80) !== 0;
    const last = (sequenceFlag & 0x40) !== 0;
    let payloadStart = start + 4;
    let builder = this.objectBuilders.get(objectId);
    if (first) {
      if (end - start < 11) return;
      const objectDataLength = Math.max(this.readUInt24(start + 4), 4);
      const width = this.readUInt16(start + 7);
      const height = this.readUInt16(start + 9);
      payloadStart = start + 11;
      builder = new PgsObjectBuilder(width, height, objectDataLength - 4);
      this.objectBuilders.set(objectId, builder);
    }
    if (!builder) return;
    for (let index = payloadStart; index < end; index += 1) builder.append(this.byteAt(index));
    if (last || builder.isComplete()) {
      this.objects.set(objectId, {
        width: builder.width,
        height: builder.height,
        rle: builder.rleData(),
      });
      this.objectBuilders.delete(objectId);
    }
  }

  private finishDisplaySet(ptsMs: number): void {
    const composition = this.currentComposition;
    if (!composition) return;
    if (composition.startMs + 5000 < this.minStartMs) {
      this.currentComposition = null;
      return;
    }
    if (composition.startMs > this.maxEndMs) {
      this.currentComposition = null;
      return;
    }
    const palette = this.palettes.get(composition.paletteId) ?? Array.from(this.palettes.values()).pop() ?? Array.from({ length: 256 }, () => [0, 0, 0, 0]);
    const rendered = composition.objects
      .map((compositionObject) => {
        const image = this.objects.get(compositionObject.objectId);
        if (!image) return null;
        const rgba = decodeRle(image.rle, image.width, image.height, palette);
        return {
          rgba,
          x: compositionObject.x,
          y: compositionObject.y,
          width: image.width,
          height: image.height,
        };
      })
      .filter((value): value is PgsRenderedObject => value != null);
    this.displaySets.push({
      startMs: composition.startMs || ptsMs,
      planeWidth: composition.planeWidth,
      planeHeight: composition.planeHeight,
      objects: rendered,
    });
    this.currentComposition = null;
  }

  private async buildCues(): Promise<ImageSubtitleCue[]> {
    const cues: ImageSubtitleCue[] = [];
    for (let index = 0; index < this.displaySets.length; index += 1) {
      const set = this.displaySets[index];
      if (!set?.objects.length) continue;
      const next = this.displaySets[index + 1];
      const endMs = next && next.startMs > set.startMs ? next.startMs : set.startMs + 5000;
      if (endMs < this.minStartMs) continue;
      if (set.startMs > this.maxEndMs) continue;
      for (const object of set.objects) {
        cues.push({
          startMs: set.startMs,
          endMs,
          planeWidth: set.planeWidth,
          planeHeight: set.planeHeight,
          imageDataUrl: await cachePgsBitmap(object.width, object.height, object.rgba),
          x: object.x,
          y: object.y,
          width: object.width,
          height: object.height,
        });
      }
    }
    return cues;
  }

  private byteAt(offset: number): number {
    return this.bytes[offset] ?? 0;
  }

  private readUInt16(offset: number): number {
    return (this.byteAt(offset) << 8) | this.byteAt(offset + 1);
  }

  private readUInt24(offset: number): number {
    return (this.byteAt(offset) << 16) | (this.byteAt(offset + 1) << 8) | this.byteAt(offset + 2);
  }

  private readUInt32(offset: number): number {
    return (
      this.byteAt(offset) * 0x1000000 +
      ((this.byteAt(offset + 1) << 16) | (this.byteAt(offset + 2) << 8) | this.byteAt(offset + 3))
    );
  }
}

function decodeRle(rle: Uint8Array, width: number, height: number, palette: number[][]): Uint8ClampedArray {
  const rgba = new Uint8ClampedArray(width * height * 4);
  let read = 0;
  let x = 0;
  let y = 0;

  const advanceTransparent = (length: number) => {
    for (let count = 0; count < Math.max(length, 0); count += 1) {
      if (x >= width) {
        x = 0;
        y += 1;
      }
      if (y >= height) return;
      x += 1;
    }
  };

  const putPixel = (colorIndex: number) => {
    if (x >= width) {
      x = 0;
      y += 1;
    }
    if (y >= height) return;
    const color = palette[colorIndex] ?? [0, 0, 0, 0];
    const offset = (y * width + x) * 4;
    rgba[offset] = color[0] ?? 0;
    rgba[offset + 1] = color[1] ?? 0;
    rgba[offset + 2] = color[2] ?? 0;
    rgba[offset + 3] = color[3] ?? 0;
    x += 1;
  };

  const putRun = (length: number, colorIndex: number) => {
    if (colorIndex === 0) {
      advanceTransparent(length);
      return;
    }
    for (let count = 0; count < Math.max(length, 0); count += 1) putPixel(colorIndex);
  };

  while (read < rle.length && y < height) {
    const value = rle[read++] ?? 0;
    if (value !== 0) {
      putPixel(value);
      continue;
    }
    const control = rle[read++] ?? 0;
    if (control === 0) {
      x = 0;
      y += 1;
    } else if (control < 0x40) {
      putRun(control, 0);
    } else if (control < 0x80) {
      putRun(((control & 0x3f) << 8) | (rle[read++] ?? 0), 0);
    } else if (control < 0xc0) {
      putRun(control & 0x3f, rle[read++] ?? 0);
    } else {
      const length = ((control & 0x3f) << 8) | (rle[read++] ?? 0);
      putRun(length, rle[read++] ?? 0);
    }
  }
  return rgba;
}

function yCrCbToRgba(y: number, cr: number, cb: number, alpha: number): number[] {
  if (alpha === 0) return [0, 0, 0, 0];
  const yy = y;
  const cbb = cb - 128;
  const crr = cr - 128;
  return [
    clamp(Math.round(yy + 1.402 * crr)),
    clamp(Math.round(yy - 0.344136 * cbb - 0.714136 * crr)),
    clamp(Math.round(yy + 1.772 * cbb)),
    alpha,
  ];
}

function cachePgsBitmap(width: number, height: number, rgba: Uint8ClampedArray): Promise<string> {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const context = canvas.getContext('2d');
  if (!context) return Promise.resolve('');
  context.putImageData(new ImageData(new Uint8ClampedArray(rgba), width, height), 0, 0);
  if (!canvas.toBlob) return Promise.resolve(canvas.toDataURL('image/png'));
  return new Promise((resolve) => {
    canvas.toBlob((blob) => {
      resolve(blob ? URL.createObjectURL(blob) : canvas.toDataURL('image/png'));
    }, 'image/png');
  });
}

function clamp(value: number): number {
  return Math.max(0, Math.min(255, value));
}
