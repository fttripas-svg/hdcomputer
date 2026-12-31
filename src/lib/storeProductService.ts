import {
  STORE_PRODUCTS,
  type StoreCategory,
  type StoreProduct,
  type StoreProductCondition,
  type StoreProductSpec,
} from '../data/siteData';
import type { MultiLangText } from './autoTranslateService';

export interface ImageAdjustments {
  brightness: number;
  contrast: number;
  saturate: number;
  sharpness: number;
  studioFrame: boolean;
}

export interface ProductEnhancementResult {
  improvedName: string;
  brand: string;
  category: StoreCategory;
  condition: StoreProductCondition;
  shortSummary: string;
  description: string;
  warranty: string;
  workshopNote: string;
  suggestedPriceMzn: number;
  badge: string;
  imageAlt: string;
  qualityScore: number;
  specs: StoreProductSpec[];
  highlights: string[];
  improvementsApplied: string[];
  photoTips: string[];
  imageAdjustments: ImageAdjustments;
}

export interface ProductTranslations {
  name?: MultiLangText;
  shortSummary?: MultiLangText;
  description?: MultiLangText;
  warranty?: MultiLangText;
  workshopNote?: MultiLangText;
  badge?: MultiLangText;
}

export interface CustomStoreProduct extends StoreProduct {
  aiEnhanced?: boolean;
  aiScore?: number;
  aiBadge?: string;
  aiHighlights?: string[];
  createdAtIso?: string;
  translations?: ProductTranslations;
}

const CUSTOM_PRODUCTS_KEY = 'hdc_store_custom_products';
const CONDITION_OVERRIDES_KEY = 'hdc_store_condition_overrides';
export const STORE_PRODUCTS_UPDATED_EVENT = 'hdc-store-products-updated';

export function loadConditionOverrides(): Record<string, StoreProductCondition> {
  if (typeof window === 'undefined') return {};
  try {
    const raw = window.localStorage.getItem(CONDITION_OVERRIDES_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === 'object' ? (parsed as Record<string, StoreProductCondition>) : {};
  } catch {
    return {};
  }
}

export function setProductConditionOverride(
  productId: string,
  condition: StoreProductCondition
): Record<string, StoreProductCondition> {
  const next = { ...loadConditionOverrides(), [productId]: condition };
  if (typeof window !== 'undefined') {
    window.localStorage.setItem(CONDITION_OVERRIDES_KEY, JSON.stringify(next));
    window.dispatchEvent(new CustomEvent(STORE_PRODUCTS_UPDATED_EVENT));
  }
  return next;
}

export function getProductCondition(
  product: StoreProduct,
  overrides?: Record<string, StoreProductCondition>
): StoreProductCondition {
  const map = overrides ?? loadConditionOverrides();
  const value = map[product.id] ?? product.condition;
  return value === 'Usado' ? 'Usado' : 'Novo';
}

export function loadCustomStoreProducts(): CustomStoreProduct[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(CUSTOM_PRODUCTS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as CustomStoreProduct[]) : [];
  } catch {
    return [];
  }
}

export function saveCustomStoreProducts(products: CustomStoreProduct[]): void {
  if (typeof window === 'undefined') return;
  window.localStorage.setItem(CUSTOM_PRODUCTS_KEY, JSON.stringify(products));
  window.dispatchEvent(new CustomEvent(STORE_PRODUCTS_UPDATED_EVENT));
}

export function addCustomStoreProduct(product: CustomStoreProduct): CustomStoreProduct[] {
  const existing = loadCustomStoreProducts();
  const next = [product, ...existing.filter((p) => p.id !== product.id)];
  saveCustomStoreProducts(next);
  return next;
}

export function removeCustomStoreProduct(productId: string): CustomStoreProduct[] {
  const existing = loadCustomStoreProducts();
  const next = existing.filter((p) => p.id !== productId);
  saveCustomStoreProducts(next);
  return next;
}

export function getCombinedStoreProducts(): CustomStoreProduct[] {
  return [...loadCustomStoreProducts(), ...STORE_PRODUCTS];
}

export const DEFAULT_IMAGE_ADJUSTMENTS: ImageAdjustments = {
  brightness: 1.08,
  contrast: 1.1,
  saturate: 1.12,
  sharpness: 0.35,
  studioFrame: true,
};

function applyUnsharpConvolution(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  amount: number
): void {
  if (amount <= 0.02) return;
  try {
    const imageData = ctx.getImageData(0, 0, width, height);
    const src = imageData.data;
    const out = new Uint8ClampedArray(src.length);
    const k = Math.min(0.65, amount * 0.65);

    for (let y = 0; y < height; y++) {
      for (let x = 0; x < width; x++) {
        const idx = (y * width + x) * 4;
        if (x === 0 || y === 0 || x === width - 1 || y === height - 1) {
          out[idx] = src[idx];
          out[idx + 1] = src[idx + 1];
          out[idx + 2] = src[idx + 2];
          out[idx + 3] = src[idx + 3];
          continue;
        }
        const up = ((y - 1) * width + x) * 4;
        const down = ((y + 1) * width + x) * 4;
        const left = (y * width + (x - 1)) * 4;
        const right = (y * width + (x + 1)) * 4;

        for (let c = 0; c < 3; c++) {
          const center = src[idx + c];
          const avg = (src[up + c] + src[down + c] + src[left + c] + src[right + c]) * 0.25;
          out[idx + c] = Math.max(0, Math.min(255, Math.round(center + (center - avg) * k * 2.2)));
        }
        out[idx + 3] = src[idx + 3];
      }
    }

    imageData.data.set(out);
    ctx.putImageData(imageData, 0, 0);
  } catch {
    // Skip convolution if browser blocks pixel readback
  }
}

export function loadImageElement(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error('Não foi possível ler a imagem seleccionada.'));
    img.src = src;
  });
}

/**
 * Enhances uploaded product photography into a crisp, studio-ready e-commerce asset.
 */
export async function applyStudioImageEnhancement(
  sourceDataUrl: string,
  adj: ImageAdjustments
): Promise<string> {
  const img = await loadImageElement(sourceDataUrl);
  const canvasW = 900;
  const canvasH = 675; // 4:3 e-commerce card ratio
  const canvas = document.createElement('canvas');
  canvas.width = canvasW;
  canvas.height = canvasH;
  const ctx = canvas.getContext('2d');
  if (!ctx) return sourceDataUrl;

  if (adj.studioFrame) {
    // Clean soft studio gradient backdrop
    const grad = ctx.createRadialGradient(
      canvasW * 0.5,
      canvasH * 0.46,
      canvasW * 0.08,
      canvasW * 0.5,
      canvasH * 0.5,
      canvasW * 0.65
    );
    grad.addColorStop(0, '#FFFFFF');
    grad.addColorStop(0.7, '#F7F9FC');
    grad.addColorStop(1, '#E9EEF6');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, canvasW, canvasH);

    // Subtle floor contact shadow
    ctx.save();
    ctx.fillStyle = 'rgba(10, 22, 40, 0.09)';
    ctx.beginPath();
    ctx.ellipse(canvasW * 0.5, canvasH * 0.84, canvasW * 0.3, 18, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    const padding = 48;
    const maxW = canvasW - padding * 2;
    const maxH = canvasH - padding * 2 - 18;
    const scale = Math.min(maxW / img.width, maxH / img.height);
    const drawW = img.width * scale;
    const drawH = img.height * scale;
    const drawX = (canvasW - drawW) * 0.5;
    const drawY = (canvasH - drawH) * 0.5 - 8;

    ctx.save();
    ctx.filter = `brightness(${adj.brightness}) contrast(${adj.contrast}) saturate(${adj.saturate})`;
    ctx.drawImage(img, drawX, drawY, drawW, drawH);
    ctx.restore();

    // Subtle crisp corner frame line
    ctx.strokeStyle = 'rgba(194, 154, 66, 0.25)';
    ctx.lineWidth = 2;
    ctx.strokeRect(12, 12, canvasW - 24, canvasH - 24);
  } else {
    // Full-bleed cover crop with studio color grading
    const scale = Math.max(canvasW / img.width, canvasH / img.height);
    const drawW = img.width * scale;
    const drawH = img.height * scale;
    const drawX = (canvasW - drawW) * 0.5;
    const drawY = (canvasH - drawH) * 0.5;

    ctx.save();
    ctx.filter = `brightness(${adj.brightness}) contrast(${adj.contrast}) saturate(${adj.saturate})`;
    ctx.drawImage(img, drawX, drawY, drawW, drawH);
    ctx.restore();
  }

  applyUnsharpConvolution(ctx, canvasW, canvasH, adj.sharpness);
  return canvas.toDataURL('image/jpeg', 0.82);
}

/**
 * Compresses an uploaded image file to a safe data URL for API submission.
 */
export async function fileToCompressedDataUrl(file: File, maxDim = 1024): Promise<string> {
  const rawUrl = await new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result ?? ''));
    reader.onerror = () => reject(new Error('Falha ao ler o ficheiro de imagem.'));
    reader.readAsDataURL(file);
  });

  const img = await loadImageElement(rawUrl);
  const scale = Math.min(1, maxDim / Math.max(img.width, img.height));
  const w = Math.max(1, Math.round(img.width * scale));
  const h = Math.max(1, Math.round(img.height * scale));
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');
  if (!ctx) return rawUrl;
  ctx.drawImage(img, 0, 0, w, h);
  return canvas.toDataURL('image/jpeg', 0.86);
}

export interface EnhanceProductRequestPayload {
  imageDataUrl?: string;
  draftName?: string;
  draftBrand?: string;
  draftCategory?: string;
  draftCondition?: StoreProductCondition;
  draftPrice?: string | number;
  draftNotes?: string;
  draftWarranty?: string;
}

export async function callProductSalesAI(
  payload: EnhanceProductRequestPayload
): Promise<ProductEnhancementResult> {
  const response = await fetch('/api/store/enhance-product', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });

  const data = (await response.json().catch(() => ({}))) as Partial<ProductEnhancementResult> & {
    error?: string;
  };

  if (!response.ok) {
    throw new Error(
      data.error || `Erro ao comunicar com a IA de vendas (HTTP ${response.status}).`
    );
  }

  return data as ProductEnhancementResult;
}
