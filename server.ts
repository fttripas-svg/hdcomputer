import 'dotenv/config';
import express from 'express';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { GoogleGenAI } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT || 3000);
const isProduction = process.env.NODE_ENV === 'production';

const STORE_CATEGORIES = [
  'Computadores e Notebooks',
  'Televisores e Monitores',
  'Telefones e Smartphones',
  'Peças e Componentes',
  'Periféricos e Acessórios',
  'Impressoras e Consumíveis',
  'Consolas e Jogos',
  'Cabos, Adaptadores e Armazenamento',
];

function getGeminiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey) return null;
  return new GoogleGenAI({
    apiKey,
    httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
  });
}

const FAST_MODELS = ['gemini-3.5-flash-lite', 'gemini-helium'] as const;

async function createInteractionWithFallback(
  ai: GoogleGenAI,
  params: Omit<Parameters<GoogleGenAI['interactions']['create']>[0], 'model' | 'stream'>
): Promise<{ output_text?: string }> {
  let lastError: unknown;
  for (const model of FAST_MODELS) {
    try {
      const interaction = await ai.interactions.create({ ...params, model, stream: false } as Parameters<
        GoogleGenAI['interactions']['create']
      >[0]);
      return interaction as { output_text?: string };
    } catch (err) {
      lastError = err;
      const msg = err instanceof Error ? err.message : String(err);
      const status = (err as { status?: number })?.status;
      if (status === 429 || status === 503 || msg.includes('429') || msg.includes('RESOURCE_EXHAUSTED')) {
        continue;
      }
      throw err;
    }
  }
  throw lastError;
}

function clamp(val: unknown, min: number, max: number, fallback: number): number {
  const n = typeof val === 'number' ? val : Number(val);
  if (!Number.isFinite(n)) return fallback;
  return Math.max(min, Math.min(max, n));
}

function parseDataUrlImage(dataUrl: unknown): { mimeType: string; data: string } | null {
  if (typeof dataUrl !== 'string') return null;
  const match = dataUrl.match(/^data:(image\/(?:jpeg|jpg|png|webp));base64,([A-Za-z0-9+/=\s]+)$/);
  if (!match) return null;
  const mimeType = match[1] === 'image/jpg' ? 'image/jpeg' : match[1];
  const data = match[2].replace(/\s+/g, '');
  if (!data || data.length > 14_000_000) return null;
  return { mimeType, data };
}

const app = express();
app.use(express.json({ limit: '16mb' }));

app.post('/api/store/enhance-product', async (req, res) => {
  const ai = getGeminiClient();
  if (!ai) {
    res.status(503).json({
      error:
        'A chave da API Gemini não está configurada no servidor. Verifique as definições de segredos (Settings > Secrets).',
    });
    return;
  }

  const body = (req.body ?? {}) as {
    imageDataUrl?: string;
    draftName?: string;
    draftBrand?: string;
    draftCategory?: string;
    draftPrice?: string | number;
    draftNotes?: string;
    draftWarranty?: string;
    draftCondition?: string;
  };

  const parsedImage = parseDataUrlImage(body.imageDataUrl);
  const draftName = String(body.draftName ?? '').trim().slice(0, 160);
  const draftBrand = String(body.draftBrand ?? '').trim().slice(0, 100);
  const draftCategory = String(body.draftCategory ?? '').trim().slice(0, 100);
  const draftPrice = String(body.draftPrice ?? '').trim().slice(0, 40);
  const draftNotes = String(body.draftNotes ?? '').trim().slice(0, 1000);
  const draftWarranty = String(body.draftWarranty ?? '').trim().slice(0, 100);
  const draftCondition = body.draftCondition === 'Usado' ? 'Usado' : body.draftCondition === 'Novo' ? 'Novo' : '';

  if (!parsedImage && !draftName && !draftNotes) {
    res.status(400).json({
      error: 'Carregue uma fotografia do produto ou introduza o nome/notas para a IA melhorar.',
    });
    return;
  }

  const promptText = [
    'Analise este produto para a Loja Online da HD Computer (Songo, Tete — Moçambique).',
    'Melhore AUTOMATICAMENTE toda a qualidade comercial, apresentação, escrita em Português (PT-MZ/PT-PT), clareza técnica e apelo de venda.',
    `Categorias válidas (escolha exactamente uma): ${STORE_CATEGORIES.join(' | ')}.`,
    draftName ? `Nome rascunho fornecido: "${draftName}"` : 'Nome rascunho: não fornecido (identifique pela imagem se possível).',
    draftBrand ? `Marca rascunho: "${draftBrand}"` : '',
    draftCategory ? `Categoria rascunho: "${draftCategory}"` : '',
    draftPrice ? `Preço rascunho (MT): "${draftPrice}"` : '',
    draftCondition ? `Condição indicada: "${draftCondition}"` : 'Condição: classifique como "Novo" ou "Usado" com base na foto e notas.',
    draftWarranty ? `Garantia rascunho: "${draftWarranty}"` : '',
    draftNotes ? `Notas / estado fornecidos pelo vendedor: "${draftNotes}"` : '',
    '',
    'Regras de qualidade:',
    '- Crie um título comercial forte, claro e profissional (sem spam nem MAIÚSCULAS exageradas).',
    '- Crie um resumo curto de 1 linha focado nas especificações-chave.',
    '- Crie uma descrição persuasiva e confiável em 2-4 frases prontas para vender.',
    '- Liste 3 a 5 especificações técnicas estruturadas ({ label, value }). Não invente números impossíveis; quando algo não estiver visível nem nas notas, indique apenas o que é identificável com confiança.',
    '- Avalie a qualidade da fotografia/apresentação (photoScore 0-100) e sugira ajustes ópticos de estúdio (brightness 0.85..1.35, contrast 0.9..1.4, saturate 0.85..1.4, sharpness 0..1) para deixar a foto mais nítida, iluminada e vendedora.',
    '- Se o preço não foi fornecido, sugira uma estimativa realista em Meticais (MT) para o mercado de Moçambique (ou 0 se não for possível identificar o produto).',
  ]
    .filter(Boolean)
    .join('\n');

  const inputBlocks = parsedImage
    ? [
        {
          type: 'image' as const,
          mime_type: parsedImage.mimeType,
          data: parsedImage.data,
        },
        {
          type: 'text' as const,
          text: promptText,
        },
      ]
    : promptText;

  try {
    const interaction = await createInteractionWithFallback(ai, {
      input: inputBlocks,
      system_instruction:
        'És o especialista sénior de e-commerce, fotografia de produto e copywriting de vendas da HD Computer em Moçambique. Responde sempre em JSON válido seguindo exactamente o esquema pedido.',
      store: false,
      response_format: {
        type: 'text',
        mime_type: 'application/json',
        schema: {
          type: 'object',
          properties: {
            improvedName: { type: 'string' },
            brand: { type: 'string' },
            category: { type: 'string', enum: STORE_CATEGORIES },
            condition: { type: 'string', enum: ['Novo', 'Usado'] },
            shortSummary: { type: 'string' },
            description: { type: 'string' },
            warranty: { type: 'string' },
            workshopNote: { type: 'string' },
            suggestedPriceMzn: { type: 'number' },
            badge: { type: 'string' },
            imageAlt: { type: 'string' },
            qualityScore: { type: 'integer' },
            specs: {
              type: 'array',
              items: {
                type: 'object',
                properties: {
                  label: { type: 'string' },
                  value: { type: 'string' },
                },
                required: ['label', 'value'],
              },
            },
            highlights: {
              type: 'array',
              items: { type: 'string' },
            },
            improvementsApplied: {
              type: 'array',
              items: { type: 'string' },
            },
            photoTips: {
              type: 'array',
              items: { type: 'string' },
            },
            imageAdjustments: {
              type: 'object',
              properties: {
                brightness: { type: 'number' },
                contrast: { type: 'number' },
                saturate: { type: 'number' },
                sharpness: { type: 'number' },
                studioFrame: { type: 'boolean' },
              },
              required: ['brightness', 'contrast', 'saturate', 'sharpness', 'studioFrame'],
            },
          },
          required: [
            'improvedName',
            'brand',
            'category',
            'condition',
            'shortSummary',
            'description',
            'warranty',
            'workshopNote',
            'suggestedPriceMzn',
            'badge',
            'imageAlt',
            'qualityScore',
            'specs',
            'highlights',
            'improvementsApplied',
            'photoTips',
            'imageAdjustments',
          ],
        },
      },
    });

    const rawText = interaction.output_text?.trim();
    if (!rawText) {
      res.status(502).json({
        error: 'A IA não devolveu dados para este produto. Tente novamente com outra foto ou descrição.',
      });
      return;
    }

    let parsed: Record<string, unknown>;
    try {
      parsed = JSON.parse(rawText) as Record<string, unknown>;
    } catch {
      res.status(502).json({
        error: 'Não foi possível interpretar a resposta da IA de vendas. Tente novamente.',
      });
      return;
    }

    const rawCat = String(parsed.category ?? '');
    const safeCategory = STORE_CATEGORIES.includes(rawCat)
      ? rawCat
      : STORE_CATEGORIES.includes(draftCategory)
      ? draftCategory
      : STORE_CATEGORIES[0];

    const adj = (parsed.imageAdjustments ?? {}) as Record<string, unknown>;
    const rawSpecs = Array.isArray(parsed.specs) ? parsed.specs : [];
    const safeSpecs = rawSpecs
      .slice(0, 6)
      .map((s) => {
        const obj = (s ?? {}) as Record<string, unknown>;
        return {
          label: String(obj.label ?? '').trim().slice(0, 60),
          value: String(obj.value ?? '').trim().slice(0, 140),
        };
      })
      .filter((s) => s.label && s.value);

    const toStringList = (val: unknown, max: number) =>
      Array.isArray(val)
        ? val
            .slice(0, max)
            .map((x) => String(x ?? '').trim().slice(0, 220))
            .filter(Boolean)
        : [];

    res.json({
      improvedName: String(parsed.improvedName ?? draftName).trim().slice(0, 120) || 'Produto HD Computer',
      brand: String(parsed.brand ?? draftBrand).trim().slice(0, 80) || 'HD Computer',
      category: safeCategory,
      condition: parsed.condition === 'Usado' ? 'Usado' : parsed.condition === 'Novo' ? 'Novo' : draftCondition || 'Novo',
      shortSummary: String(parsed.shortSummary ?? '').trim().slice(0, 220),
      description: String(parsed.description ?? '').trim().slice(0, 1200),
      warranty: String(parsed.warranty ?? draftWarranty).trim().slice(0, 80) || '6 meses de garantia',
      workshopNote: String(parsed.workshopNote ?? '').trim().slice(0, 240),
      suggestedPriceMzn: Math.round(clamp(parsed.suggestedPriceMzn, 0, 50_000_000, 0)),
      badge: String(parsed.badge ?? '').trim().slice(0, 40),
      imageAlt: String(parsed.imageAlt ?? '').trim().slice(0, 180),
      qualityScore: Math.round(clamp(parsed.qualityScore, 40, 100, 85)),
      specs: safeSpecs,
      highlights: toStringList(parsed.highlights, 6),
      improvementsApplied: toStringList(parsed.improvementsApplied, 6),
      photoTips: toStringList(parsed.photoTips, 4),
      imageAdjustments: {
        brightness: Number(clamp(adj.brightness, 0.9, 1.32, 1.08).toFixed(2)),
        contrast: Number(clamp(adj.contrast, 0.92, 1.35, 1.1).toFixed(2)),
        saturate: Number(clamp(adj.saturate, 0.88, 1.35, 1.12).toFixed(2)),
        sharpness: Number(clamp(adj.sharpness, 0, 1, 0.35).toFixed(2)),
        studioFrame: typeof adj.studioFrame === 'boolean' ? adj.studioFrame : true,
      },
    });
  } catch (error) {
    const status =
      error && typeof error === 'object' && 'status' in error
        ? Number((error as { status?: unknown }).status)
        : 500;
    const message = error instanceof Error ? error.message : String(error);

    if (status === 403 || status === 401 || message.includes('API_KEY_INVALID')) {
      res.status(403).json({
        error: 'Chave da API Gemini inválida ou sem permissão. Verifique em Settings > Secrets.',
      });
      return;
    }
    if (status === 429 || message.includes('RESOURCE_EXHAUSTED')) {
      res.status(429).json({
        error: 'Limite temporário da API Gemini atingido. Aguarde alguns instantes e tente novamente.',
      });
      return;
    }

    console.error('[enhance-product] Gemini error:', error);
    res.status(502).json({
      error: 'Não foi possível contactar a IA de vendas neste momento. Tente novamente.',
    });
  }
});

// Auto-translate newly entered user content into ALL 5 African languages (pt, en, fr, sw, ar) in a single call
app.post('/api/i18n/translate-entry', async (req, res) => {
  const ai = getGeminiClient();
  const body = (req.body ?? {}) as { fields?: Record<string, unknown> };
  const rawFields = body.fields && typeof body.fields === 'object' ? body.fields : {};

  const cleanEntries = Object.entries(rawFields)
    .slice(0, 12)
    .map(([k, v]) => [k.slice(0, 48), String(v ?? '').trim().slice(0, 1200)] as const)
    .filter(([k, v]) => k && v.length >= 2);

  if (cleanEntries.length === 0) {
    res.json({ translations: {} });
    return;
  }

  const fallbackMap = Object.fromEntries(
    cleanEntries.map(([k, v]) => [k, { pt: v, en: v, fr: v, sw: v, ar: v }])
  );

  if (!ai) {
    res.json({ translations: fallbackMap, fallback: true });
    return;
  }

  const sourceObj = Object.fromEntries(cleanEntries);
  const langSchema = {
    type: 'object' as const,
    properties: {
      pt: { type: 'string' as const },
      en: { type: 'string' as const },
      fr: { type: 'string' as const },
      sw: { type: 'string' as const },
      ar: { type: 'string' as const },
    },
    required: ['pt', 'en', 'fr', 'sw', 'ar'],
  };
  const fieldProps = Object.fromEntries(cleanEntries.map(([k]) => [k, langSchema]));

  try {
    const interaction = await createInteractionWithFallback(ai, {
      input:
        'Detect the language of each user-entered field below and translate it accurately into ALL 5 African languages:\n' +
        '- pt: Portuguese\n- en: English\n- fr: French\n- sw: Kiswahili\n- ar: Modern Standard Arabic\n\n' +
        'Keep brand names (HD Computer, SIGEP, MOÇAMBOLA, M-Pesa, e-Mola, WhatsApp), model numbers, emails, phone numbers, and currency codes (MT/MZN) intact.\n' +
        'Preserve natural tone and brevity. Return valid JSON matching the exact schema.\n\n' +
        JSON.stringify(sourceObj),
      store: false,
      response_format: {
        type: 'text',
        mime_type: 'application/json',
        schema: {
          type: 'object',
          properties: fieldProps,
          required: cleanEntries.map(([k]) => k),
        },
      },
    });

    const rawText = interaction.output_text?.trim();
    if (!rawText) {
      res.json({ translations: fallbackMap, fallback: true });
      return;
    }

    const parsed = JSON.parse(rawText) as Record<string, Partial<Record<string, unknown>>>;
    const normalized: Record<string, { pt: string; en: string; fr: string; sw: string; ar: string }> = {};
    for (const [k, orig] of cleanEntries) {
      const item = parsed[k] ?? {};
      normalized[k] = {
        pt: typeof item.pt === 'string' && item.pt.trim() ? item.pt.trim() : orig,
        en: typeof item.en === 'string' && item.en.trim() ? item.en.trim() : orig,
        fr: typeof item.fr === 'string' && item.fr.trim() ? item.fr.trim() : orig,
        sw: typeof item.sw === 'string' && item.sw.trim() ? item.sw.trim() : orig,
        ar: typeof item.ar === 'string' && item.ar.trim() ? item.ar.trim() : orig,
      };
    }

    res.json({ translations: normalized });
  } catch (error) {
    console.error('[translate-entry] Fallback used:', error);
    res.json({ translations: fallbackMap, fallback: true });
  }
});

async function startServer() {
  if (!isProduction) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    if (fs.existsSync(distDir)) {
      app.use(express.static(distDir));
      app.get('*', (_req, res) => {
        res.sendFile(path.join(distDir, 'index.html'));
      });
    }
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`HD Computer server running on http://0.0.0.0:${PORT}`);
  });
}

void startServer();
