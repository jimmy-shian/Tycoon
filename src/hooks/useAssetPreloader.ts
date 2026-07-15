import { useCallback, useEffect, useRef, useState } from "react";
import type {
  AssetLoadResult,
  AssetPreloadState,
  AssetStatus,
  SpriteAssetKey,
} from "../assets/types";
import { ALL_ASSET_KEYS, ASSET_MANIFEST, getSheetPath } from "../config/sprites";

// ---------------------------------------------------------------------------
// 格式偵測：瀏覽器是否支援 WebP / AVIF
// ---------------------------------------------------------------------------

let formatCache: { webp: boolean; avif: boolean } | null = null;

function detectFormats(): { webp: boolean; avif: boolean } {
  if (formatCache) return formatCache;
  const canvas = document.createElement("canvas");
  canvas.width = 1;
  canvas.height = 1;
  const webp =
    canvas.toDataURL("image/webp").startsWith("data:image/webp");
  const avif = false;
  formatCache = { webp, avif };
  return formatCache;
}

function bestExtension(): string {
  const { avif, webp } = detectFormats();
  if (avif) return "avif";
  if (webp) return "webp";
  return "png";
}

// ---------------------------------------------------------------------------
// 單一圖片載入
// ---------------------------------------------------------------------------

function loadImage(url: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.decoding = "async";
    img.loading = "eager";
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error(`Failed to load: ${url}`));
    img.src = url;
  });
}

function tryLoadWithFallback(
  primaryUrl: string,
  fallbackUrl: string,
): Promise<HTMLImageElement> {
  return loadImage(primaryUrl).catch(() => loadImage(fallbackUrl));
}

// ---------------------------------------------------------------------------
// 預載入狀態工廠
// ---------------------------------------------------------------------------

type ResultMap = Record<SpriteAssetKey, AssetLoadResult>;

function makePendingResult(key: SpriteAssetKey): AssetLoadResult {
  return {
    key,
    status: "pending" as AssetStatus,
    image: null,
    durationMs: 0,
    error: null,
  };
}

function makeInitialState(keys: SpriteAssetKey[]): AssetPreloadState {
  const results = {} as ResultMap;
  for (const key of keys) {
    results[key] = makePendingResult(key);
  }
  return {
    results,
    loadedCount: 0,
    errorCount: 0,
    totalCount: keys.length,
    progress: 0,
    isDone: false,
  };
}

function computeDerived(
  results: ResultMap,
  totalCount: number,
): Pick<AssetPreloadState, "loadedCount" | "errorCount" | "progress" | "isDone"> {
  let loadedCount = 0;
  let errorCount = 0;
  for (const key of Object.keys(results) as SpriteAssetKey[]) {
    const r = results[key];
    if (r.status === "loaded") loadedCount++;
    if (r.status === "error") errorCount++;
  }
  const finished = loadedCount + errorCount;
  return {
    loadedCount,
    errorCount,
    progress: totalCount > 0 ? (finished / totalCount) * 100 : 0,
    isDone: finished >= totalCount,
  };
}

// ---------------------------------------------------------------------------
// Hook
// ---------------------------------------------------------------------------

export interface UseAssetPreloaderOptions {
  autoStart?: boolean;
  keys?: SpriteAssetKey[];
  timeoutMs?: number;
}

export interface UseAssetPreloaderReturn {
  state: AssetPreloadState;
  preload: () => Promise<AssetPreloadState>;
  reset: () => void;
  getImage: (key: SpriteAssetKey) => HTMLImageElement | null;
  getFallback: (key: SpriteAssetKey) => string;
}

export function useAssetPreloader(
  options: UseAssetPreloaderOptions = {},
): UseAssetPreloaderReturn {
  const {
    autoStart = true,
    keys = ALL_ASSET_KEYS,
    timeoutMs = 8000,
  } = options;

  const [state, setState] = useState<AssetPreloadState>(() =>
    makeInitialState(keys),
  );
  const resultsRef = useRef<ResultMap>({} as ResultMap);
  const startedRef = useRef(false);

  const preload = useCallback(async (): Promise<AssetPreloadState> => {
    const ext = bestExtension();
    const pendingResults: ResultMap = { ...resultsRef.current };

    for (const key of keys) {
      const existing = pendingResults[key];
      if (
        existing &&
        (existing.status === "loaded" || existing.status === "loading")
      ) {
        continue;
      }
      pendingResults[key] = {
        ...makePendingResult(key),
        status: "loading" as AssetStatus,
      };
    }

    setState(makeInitialState(keys));

    const loadPromises: Promise<AssetLoadResult>[] = keys.map(
      async (key): Promise<AssetLoadResult> => {
        const start = performance.now();
        const entry = ASSET_MANIFEST[key];
        if (!entry) {
          return {
            key,
            status: "error" as AssetStatus,
            image: null,
            durationMs: 0,
            error: `No manifest entry for key: ${key}`,
          };
        }

        const primaryUrl = getSheetPath(key, ext);
        const fallbackUrl = getSheetPath(key, "png");

        let timeoutId: number | undefined;
        const timeoutPromise =
          timeoutMs > 0
            ? new Promise<never>((_, reject) => {
                timeoutId = window.setTimeout(
                  () => reject(new Error(`Timeout loading ${key}`)),
                  timeoutMs,
                );
              })
            : new Promise<never>(() => {});

        try {
          const image = await Promise.race([
            tryLoadWithFallback(primaryUrl, fallbackUrl),
            timeoutPromise,
          ]);
          if (timeoutId !== undefined) window.clearTimeout(timeoutId);
          return {
            key,
            status: "loaded" as AssetStatus,
            image,
            durationMs: performance.now() - start,
            error: null,
          };
        } catch (err) {
          if (timeoutId !== undefined) window.clearTimeout(timeoutId);
          return {
            key,
            status: "error" as AssetStatus,
            image: null,
            durationMs: performance.now() - start,
            error: err instanceof Error ? err.message : String(err),
          };
        }
      },
    );

    const settled = await Promise.all(loadPromises);

    for (const result of settled) {
      pendingResults[result.key] = result;
    }
    resultsRef.current = pendingResults;

    const derived = computeDerived(pendingResults, keys.length);
    const finalState: AssetPreloadState = {
      results: pendingResults,
      totalCount: keys.length,
      ...derived,
    };
    setState(finalState);
    return finalState;
  }, [keys, timeoutMs]);

  const reset = useCallback(() => {
    resultsRef.current = {} as ResultMap;
    startedRef.current = false;
    setState(makeInitialState(keys));
  }, [keys]);

  const getImage = useCallback(
    (key: SpriteAssetKey): HTMLImageElement | null => {
      const r = resultsRef.current[key];
      return r ? r.image : null;
    },
    [],
  );

  const getFallback = useCallback(
    (key: SpriteAssetKey): string => {
      const entry = ASSET_MANIFEST[key];
      return entry ? entry.fallbackEmoji : "?";
    },
    [],
  );

  useEffect(() => {
    if (autoStart && !startedRef.current) {
      startedRef.current = true;
      void preload();
    }
  }, [autoStart, preload]);

  return { state, preload, reset, getImage, getFallback };
}

// ---------------------------------------------------------------------------
// 全域快取：跨元件共享已載入圖片
// ---------------------------------------------------------------------------

const globalImageCache = new Map<SpriteAssetKey, HTMLImageElement>();

export function cacheImage(
  key: SpriteAssetKey,
  image: HTMLImageElement,
): void {
  globalImageCache.set(key, image);
}

export function getCachedImage(key: SpriteAssetKey): HTMLImageElement | null {
  return globalImageCache.get(key) ?? null;
}

export function clearImageCache(): void {
  globalImageCache.clear();
}
