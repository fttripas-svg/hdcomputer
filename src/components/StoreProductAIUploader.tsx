import { useRef, useState, type ChangeEvent, type DragEvent } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  ImagePlus,
  Loader2,
  Plus,
  RotateCcw,
  Sliders,
  Sparkles,
  Trash2,
  Wand2,
} from 'lucide-react';
import {
  formatMZN,
  STORE_CATEGORIES,
  type StoreCategory,
  type StoreProductCondition,
  type StoreProductSpec,
} from '../data/siteData';
import {
  addCustomStoreProduct,
  applyStudioImageEnhancement,
  callProductSalesAI,
  DEFAULT_IMAGE_ADJUSTMENTS,
  fileToCompressedDataUrl,
  type CustomStoreProduct,
  type ImageAdjustments,
} from '../lib/storeProductService';
import { autoTranslateFields } from '../lib/autoTranslateService';

interface StoreProductAIUploaderProps {
  onPublished: (product: CustomStoreProduct) => void;
}

export function StoreProductAIUploader({ onPublished }: StoreProductAIUploaderProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [autoEnhance, setAutoEnhance] = useState(true);
  const [dragging, setDragging] = useState(false);

  // Images
  const [originalImage, setOriginalImage] = useState<string>('');
  const [enhancedImage, setEnhancedImage] = useState<string>('');
  const [showOriginal, setShowOriginal] = useState(false);
  const [adjustments, setAdjustments] = useState<ImageAdjustments>(DEFAULT_IMAGE_ADJUSTMENTS);
  const [showImageControls, setShowImageControls] = useState(false);

  // Draft / Editable Fields
  const [name, setName] = useState('');
  const [brand, setBrand] = useState('');
  const [category, setCategory] = useState<StoreCategory>(STORE_CATEGORIES[0]);
  const [condition, setCondition] = useState<StoreProductCondition>('Novo');
  const [price, setPrice] = useState('');
  const [availability, setAvailability] = useState<'Em stock' | 'Sob encomenda'>('Em stock');
  const [warranty, setWarranty] = useState('12 meses de garantia');
  const [shortSummary, setShortSummary] = useState('');
  const [description, setDescription] = useState('');
  const [workshopNote, setWorkshopNote] = useState('');
  const [draftNotes, setDraftNotes] = useState('');
  const [badge, setBadge] = useState('');
  const [imageAlt, setImageAlt] = useState('');
  const [specs, setSpecs] = useState<StoreProductSpec[]>([
    { label: 'Estado', value: 'Novo / Verificado pela HD Computer' },
  ]);
  const [highlights, setHighlights] = useState<string[]>([]);

  // AI Feedback State
  const [enhancing, setEnhancing] = useState(false);
  const [publishing, setPublishing] = useState(false);
  const [aiError, setAiError] = useState<string | null>(null);
  const [aiDone, setAiDone] = useState(false);
  const [qualityScore, setQualityScore] = useState<number | null>(null);
  const [improvementsApplied, setImprovementsApplied] = useState<string[]>([]);
  const [photoTips, setPhotoTips] = useState<string[]>([]);
  const [publishedToast, setPublishedToast] = useState<string | null>(null);

  const runCanvasEnhancement = async (src: string, nextAdj: ImageAdjustments) => {
    if (!src) return;
    const processed = await applyStudioImageEnhancement(src, nextAdj);
    setEnhancedImage(processed);
  };

  const runSalesAI = async (overrideImage?: string) => {
    const imgToUse = overrideImage ?? originalImage;
    if (!imgToUse && !name.trim() && !draftNotes.trim()) {
      setAiError('Carregue uma foto ou escreva o nome/notas do produto para a IA melhorar.');
      return;
    }

    setEnhancing(true);
    setAiError(null);
    setAiDone(false);
    setPublishedToast(null);

    try {
      const result = await callProductSalesAI({
        imageDataUrl: imgToUse || undefined,
        draftName: name,
        draftBrand: brand,
        draftCategory: category,
        draftCondition: condition,
        draftPrice: price,
        draftNotes,
        draftWarranty: warranty,
      });

      setName(result.improvedName);
      setBrand(result.brand);
      setCategory(result.category);
      setCondition(result.condition === 'Usado' ? 'Usado' : 'Novo');
      setShortSummary(result.shortSummary);
      setDescription(result.description);
      setWarranty(result.warranty);
      setWorkshopNote(result.workshopNote);
      setBadge(result.badge);
      setImageAlt(result.imageAlt || result.improvedName);
      setQualityScore(result.qualityScore);
      setHighlights(result.highlights);
      setImprovementsApplied(result.improvementsApplied);
      setPhotoTips(result.photoTips);

      if (result.specs.length > 0) {
        setSpecs(result.specs);
      }

      if (!price.trim() && result.suggestedPriceMzn > 0) {
        setPrice(String(result.suggestedPriceMzn));
      }

      setAdjustments(result.imageAdjustments);
      if (imgToUse) {
        await runCanvasEnhancement(imgToUse, result.imageAdjustments);
        setShowOriginal(false);
      }

      setAiDone(true);
    } catch (err) {
      setAiError(
        err instanceof Error ? err.message : 'Não foi possível melhorar o produto com a IA.'
      );
    } finally {
      setEnhancing(false);
    }
  };

  const handleFile = async (file: File) => {
    if (!file.type.startsWith('image/')) {
      setAiError('Por favor carregue um ficheiro de imagem válido (JPG, PNG ou WebP).');
      return;
    }

    setAiError(null);
    setPublishedToast(null);

    try {
      const compressed = await fileToCompressedDataUrl(file, 1024);
      setOriginalImage(compressed);
      await runCanvasEnhancement(compressed, adjustments);
      setShowOriginal(false);

      if (autoEnhance) {
        await runSalesAI(compressed);
      }
    } catch (err) {
      setAiError(err instanceof Error ? err.message : 'Falha ao processar a imagem.');
    }
  };

  const handleInputChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) void handleFile(file);
    e.target.value = '';
  };

  const handleDrop = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (file) void handleFile(file);
  };

  const updateAdjustment = async <K extends keyof ImageAdjustments>(
    key: K,
    value: ImageAdjustments[K]
  ) => {
    const next = { ...adjustments, [key]: value };
    setAdjustments(next);
    if (originalImage) {
      await runCanvasEnhancement(originalImage, next);
    }
  };

  const handleAddSpec = () => {
    setSpecs((prev) => [...prev, { label: '', value: '' }]);
  };

  const handleReset = () => {
    setOriginalImage('');
    setEnhancedImage('');
    setShowOriginal(false);
    setAdjustments(DEFAULT_IMAGE_ADJUSTMENTS);
    setName('');
    setBrand('');
    setCategory(STORE_CATEGORIES[0]);
    setCondition('Novo');
    setPrice('');
    setAvailability('Em stock');
    setWarranty('12 meses de garantia');
    setShortSummary('');
    setDescription('');
    setWorkshopNote('');
    setDraftNotes('');
    setBadge('');
    setImageAlt('');
    setSpecs([{ label: 'Estado', value: 'Novo / Verificado pela HD Computer' }]);
    setHighlights([]);
    setAiError(null);
    setAiDone(false);
    setQualityScore(null);
    setImprovementsApplied([]);
    setPhotoTips([]);
    setPublishedToast(null);
  };

  const handlePublish = async () => {
    const numericPrice = Math.max(0, Number(price.replace(/[^\d.]/g, '')) || 0);
    if (name.trim().length < 2) {
      setAiError('Indique um nome válido para o produto antes de publicar.');
      return;
    }
    if (!enhancedImage && !originalImage) {
      setAiError('Carregue uma fotografia do produto antes de publicar na loja.');
      return;
    }
    if (numericPrice <= 0) {
      setAiError('Defina o preço de venda em Meticais (MT) antes de publicar.');
      return;
    }

    const cleanSpecs = specs.filter((s) => s.label.trim() && s.value.trim());
    const id = `custom-${Date.now()}`;
    const sku = `HDC-IA-${String(Date.now()).slice(-4)}`;

    setPublishing(true);
    setAiError(null);
    const productName = name.trim();
    const productSummary = shortSummary.trim() || productName;
    const productDesc = description.trim() || productSummary;
    const productWarranty = warranty.trim() || '6 meses de garantia';
    const productWorkshop = workshopNote.trim();
    const productBadge = badge.trim();

    let productTranslations;
    try {
      const tr = await autoTranslateFields({
        name: productName,
        shortSummary: productSummary,
        description: productDesc,
        warranty: productWarranty,
        workshopNote: productWorkshop,
        badge: productBadge,
      });
      productTranslations = {
        name: tr.name,
        shortSummary: tr.shortSummary,
        description: tr.description,
        warranty: tr.warranty,
        workshopNote: productWorkshop ? tr.workshopNote : undefined,
        badge: productBadge ? tr.badge : undefined,
      };
    } catch {
      productTranslations = undefined;
    }

    const product: CustomStoreProduct = {
      id,
      sku,
      name: productName,
      brand: brand.trim() || 'HD Computer',
      category,
      condition,
      price: Math.round(numericPrice),
      availability,
      warranty: productWarranty,
      image: enhancedImage || originalImage,
      imageAlt: imageAlt.trim() || productName,
      shortSummary: productSummary,
      description: productDesc,
      specs:
        cleanSpecs.length > 0
          ? cleanSpecs
          : [{ label: 'Disponibilidade', value: availability }],
      workshopNote: productWorkshop || undefined,
      aiEnhanced: aiDone,
      aiScore: qualityScore ?? undefined,
      aiBadge: productBadge || undefined,
      aiHighlights: highlights.length > 0 ? highlights : undefined,
      createdAtIso: new Date().toISOString(),
      translations: productTranslations,
    };

    try {
      addCustomStoreProduct(product);
      onPublished(product);
      setPublishedToast(
        `"${product.name}" publicado na loja por ${formatMZN(product.price)} com tradução automática para as 5 línguas africanas!`
      );
      setAiError(null);
    } catch {
      setAiError(
        'Não foi possível guardar o produto no navegador (espaço local cheio). Remova produtos antigos ou reduza a imagem.'
      );
    } finally {
      setPublishing(false);
    }
  };

  const activePreviewImage = showOriginal ? originalImage : enhancedImage || originalImage;

  return (
    <div className="overflow-hidden rounded-xl border-2 border-[#C29A42]/60 bg-white shadow-sm">
      {/* Header */}
      <div className="flex flex-col justify-between gap-2 bg-gradient-to-r from-[#041838] via-[#0A1628] to-[#041838] px-4 py-3 text-white sm:flex-row sm:items-center">
        <div className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#C29A42] text-[#060E1A]">
            <Sparkles className="h-5 w-5" aria-hidden="true" />
          </div>
          <div>
            <h3 className="font-display text-base font-bold text-[#E7C980]">
              IA de Venda · Carregar e Melhorar Produto
            </h3>
            <p className="text-[11px] text-slate-300">
              Ao carregar a foto, a IA melhora automaticamente qualidade, apresentação, título, descrição e ficha técnica.
            </p>
          </div>
        </div>

        <label className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-[#E7C980]/40 bg-white/10 px-3 py-1.5 text-[11px] font-semibold text-white">
          <input
            type="checkbox"
            checked={autoEnhance}
            onChange={(e) => setAutoEnhance(e.target.checked)}
            className="h-3.5 w-3.5 accent-[#C29A42]"
          />
          Auto-melhorar ao carregar
        </label>
      </div>

      {/* Main Content */}
      <div className="grid grid-cols-1 gap-4 p-3 sm:p-4 lg:grid-cols-12">
        {/* LEFT: Upload & Studio Image Preview */}
        <div className="space-y-3 lg:col-span-5">
          <div
            onDragOver={(e) => {
              e.preventDefault();
              setDragging(true);
            }}
            onDragLeave={() => setDragging(false)}
            onDrop={handleDrop}
            className={`relative overflow-hidden rounded-xl border-2 border-dashed transition-colors ${
              dragging
                ? 'border-[#C29A42] bg-amber-50'
                : activePreviewImage
                ? 'border-[#CBD5E1] bg-[#F6F8FB]'
                : 'border-[#CBD5E1] bg-[#F6F8FB] hover:border-[#C29A42]'
            }`}
          >
            <input
              ref={fileInputRef}
              type="file"
              accept="image/jpeg,image/png,image/webp"
              onChange={handleInputChange}
              className="hidden"
            />

            {activePreviewImage ? (
              <div className="relative">
                <img
                  src={activePreviewImage}
                  alt={imageAlt || 'Pré-visualização do produto'}
                  className="aspect-[4/3] w-full object-contain bg-white"
                />

                {enhancing && (
                  <div className="absolute inset-0 flex flex-col items-center justify-center bg-[#041838]/75 text-white backdrop-blur-xs">
                    <Loader2 className="h-8 w-8 animate-spin text-[#E7C980]" aria-hidden="true" />
                    <p className="mt-2 text-xs font-semibold text-[#E7C980]">
                      IA de Venda a melhorar foto e apresentação...
                    </p>
                  </div>
                )}

                {badge && !showOriginal && (
                  <span className="absolute left-2.5 top-2.5 rounded bg-[#0A1628] px-2 py-0.5 text-[10px] font-bold text-[#E7C980] shadow">
                    {badge}
                  </span>
                )}

                {qualityScore !== null && !enhancing && (
                  <span className="absolute right-2.5 top-2.5 rounded bg-emerald-600 px-2 py-0.5 font-mono-num text-[10px] font-bold text-white shadow">
                    Qualidade: {qualityScore}/100
                  </span>
                )}

                <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#E2E8F0] bg-[#0A1628] px-2.5 py-2 text-[11px] text-white">
                  <div className="inline-flex rounded bg-white/10 p-0.5">
                    <button
                      type="button"
                      onClick={() => setShowOriginal(false)}
                      className={`rounded px-2 py-0.5 font-semibold cursor-pointer ${
                        !showOriginal ? 'bg-[#C29A42] text-[#060E1A]' : 'text-slate-200'
                      }`}
                    >
                      Depois (IA)
                    </button>
                    <button
                      type="button"
                      onClick={() => setShowOriginal(true)}
                      className={`rounded px-2 py-0.5 font-semibold cursor-pointer ${
                        showOriginal ? 'bg-white text-[#0A1628]' : 'text-slate-200'
                      }`}
                    >
                      Original
                    </button>
                  </div>

                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => setShowImageControls((prev) => !prev)}
                      className="inline-flex items-center gap-1 rounded border border-white/20 px-2 py-0.5 font-medium text-white hover:bg-white/10 cursor-pointer"
                    >
                      <Sliders className="h-3 w-3" aria-hidden="true" />
                      Ajustar
                    </button>
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      className="inline-flex items-center gap-1 rounded border border-white/20 px-2 py-0.5 font-medium text-white hover:bg-white/10 cursor-pointer"
                    >
                      Trocar foto
                    </button>
                  </div>
                </div>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="flex w-full flex-col items-center justify-center px-4 py-10 text-center cursor-pointer"
              >
                <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#0A1628] text-[#E7C980]">
                  <ImagePlus className="h-6 w-6" aria-hidden="true" />
                </div>
                <p className="mt-3 text-sm font-bold text-[#0A1628]">
                  Clique ou arraste a fotografia do produto
                </p>
                <p className="mt-1 text-xs text-slate-500">
                  JPG, PNG ou WebP · A IA optimiza iluminação, nitidez, fundo de estúdio e texto automaticamente
                </p>
              </button>
            )}
          </div>

          {/* Manual Studio Sliders */}
          {originalImage && showImageControls && (
            <div className="space-y-2 rounded-lg border border-[#E2E8F0] bg-[#F6F8FB] p-3 text-xs">
              <div className="flex items-center justify-between">
                <span className="font-semibold text-[#0A1628]">Ajustes de Estúdio</span>
                <label className="inline-flex items-center gap-1.5 text-[11px] font-medium text-slate-700 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={adjustments.studioFrame}
                    onChange={(e) => void updateAdjustment('studioFrame', e.target.checked)}
                    className="accent-[#C29A42]"
                  />
                  Moldura de Estúdio
                </label>
              </div>
              {[
                { key: 'brightness' as const, label: 'Brilho', min: 0.85, max: 1.35, step: 0.02 },
                { key: 'contrast' as const, label: 'Contraste', min: 0.9, max: 1.4, step: 0.02 },
                { key: 'saturate' as const, label: 'Cor / Saturação', min: 0.85, max: 1.4, step: 0.02 },
                { key: 'sharpness' as const, label: 'Nitidez', min: 0, max: 1, step: 0.05 },
              ].map((ctrl) => (
                <div key={ctrl.key} className="flex items-center gap-2">
                  <span className="w-28 text-[11px] text-slate-600">{ctrl.label}</span>
                  <input
                    type="range"
                    min={ctrl.min}
                    max={ctrl.max}
                    step={ctrl.step}
                    value={adjustments[ctrl.key]}
                    onChange={(e) => void updateAdjustment(ctrl.key, Number(e.target.value))}
                    className="flex-1 accent-[#C29A42]"
                  />
                  <span className="font-mono-num w-10 text-right text-[11px] text-slate-700">
                    {adjustments[ctrl.key].toFixed(2)}
                  </span>
                </div>
              ))}
            </div>
          )}

          {/* Action button to trigger AI anytime */}
          <button
            type="button"
            disabled={enhancing}
            onClick={() => void runSalesAI()}
            className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-gradient-to-r from-[#C29A42] to-[#E5B84B] px-4 py-2.5 text-xs font-extrabold text-[#060E1A] shadow-sm transition-all hover:brightness-105 disabled:opacity-60 cursor-pointer"
          >
            {enhancing ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                A melhorar produto automaticamente...
              </>
            ) : (
              <>
                <Wand2 className="h-4 w-4" aria-hidden="true" />
                Melhorar Tudo com IA de Venda
              </>
            )}
          </button>

          {/* AI Improvements Report */}
          {(improvementsApplied.length > 0 || photoTips.length > 0) && (
            <div className="space-y-2 rounded-lg border border-emerald-200 bg-emerald-50/70 p-3 text-xs">
              {improvementsApplied.length > 0 && (
                <div>
                  <p className="font-bold text-emerald-900">Melhorias aplicadas pela IA:</p>
                  <ul className="mt-1 space-y-1 text-emerald-800">
                    {improvementsApplied.map((item, idx) => (
                      <li key={idx} className="flex items-start gap-1.5">
                        <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-600" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {photoTips.length > 0 && (
                <div className="border-t border-emerald-200 pt-2">
                  <p className="font-bold text-[#87631B]">Dicas de apresentação:</p>
                  <ul className="mt-1 space-y-0.5 text-[11px] text-slate-700">
                    {photoTips.map((tip, idx) => (
                      <li key={idx}>• {tip}</li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          )}
        </div>

        {/* RIGHT: Enhanced Commercial Listing Editor */}
        <div className="space-y-3 lg:col-span-7">
          {aiError && (
            <div className="flex items-start gap-2 rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-xs text-rose-700">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
              <span>{aiError}</span>
            </div>
          )}

          {publishedToast && (
            <div className="flex items-center gap-2 rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-2 text-xs font-semibold text-emerald-800">
              <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>{publishedToast}</span>
            </div>
          )}

          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <label htmlFor="ai-prod-name" className="block text-[11px] font-semibold text-slate-700">
                Nome Comercial do Produto
              </label>
              <input
                id="ai-prod-name"
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Ex.: Portátil HP EliteBook 840 i7 16GB"
                className="mt-1 h-9 w-full rounded-md border border-[#CBD5E1] bg-white px-3 text-xs text-[#0A1628] focus:border-[#C29A42] focus:outline-none"
              />
            </div>

            <div>
              <label htmlFor="ai-prod-cat" className="block text-[11px] font-semibold text-slate-700">
                Categoria
              </label>
              <select
                id="ai-prod-cat"
                value={category}
                onChange={(e) => setCategory(e.target.value as StoreCategory)}
                className="mt-1 h-9 w-full rounded-md border border-[#CBD5E1] bg-white px-2.5 text-xs text-[#0A1628] focus:border-[#C29A42] focus:outline-none"
              >
                {STORE_CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="ai-prod-brand" className="block text-[11px] font-semibold text-slate-700">
                Marca
              </label>
              <input
                id="ai-prod-brand"
                type="text"
                value={brand}
                onChange={(e) => setBrand(e.target.value)}
                placeholder="Ex.: HP, Dell, Samsung, Apple..."
                className="mt-1 h-9 w-full rounded-md border border-[#CBD5E1] bg-white px-3 text-xs text-[#0A1628] focus:border-[#C29A42] focus:outline-none"
              />
            </div>

            <div>
              <label htmlFor="ai-prod-price" className="block text-[11px] font-semibold text-slate-700">
                Preço de Venda (MT)
              </label>
              <input
                id="ai-prod-price"
                type="number"
                min="0"
                step="50"
                value={price}
                onChange={(e) => setPrice(e.target.value)}
                placeholder="Ex.: 45000"
                className="mt-1 h-9 w-full rounded-md border border-[#CBD5E1] bg-white px-3 font-mono-num text-xs text-[#0A1628] focus:border-[#C29A42] focus:outline-none"
              />
            </div>

            <div>
              <label htmlFor="ai-prod-stock" className="block text-[11px] font-semibold text-slate-700">
                Disponibilidade
              </label>
              <select
                id="ai-prod-stock"
                value={availability}
                onChange={(e) =>
                  setAvailability(e.target.value as 'Em stock' | 'Sob encomenda')
                }
                className="mt-1 h-9 w-full rounded-md border border-[#CBD5E1] bg-white px-2.5 text-xs text-[#0A1628] focus:border-[#C29A42] focus:outline-none"
              >
                <option value="Em stock">Em stock</option>
                <option value="Sob encomenda">Sob encomenda</option>
              </select>
            </div>

            <div>
              <label htmlFor="ai-prod-warranty" className="block text-[11px] font-semibold text-slate-700">
                Garantia
              </label>
              <input
                id="ai-prod-warranty"
                type="text"
                value={warranty}
                onChange={(e) => setWarranty(e.target.value)}
                className="mt-1 h-9 w-full rounded-md border border-[#CBD5E1] bg-white px-3 text-xs text-[#0A1628] focus:border-[#C29A42] focus:outline-none"
              />
            </div>

            <div>
              <label htmlFor="ai-prod-cond" className="block text-[11px] font-semibold text-slate-700">
                Estado (Categoria)
              </label>
              <select
                id="ai-prod-cond"
                value={condition}
                onChange={(e) => setCondition(e.target.value as StoreProductCondition)}
                className="mt-1 h-9 w-full rounded-md border border-[#CBD5E1] bg-white px-2.5 text-xs font-semibold text-[#0A1628] focus:border-[#C29A42] focus:outline-none"
              >
                <option value="Novo">Novo</option>
                <option value="Usado">Usado</option>
              </select>
            </div>

            <div>
              <label htmlFor="ai-prod-badge" className="block text-[11px] font-semibold text-slate-700">
                Selo / Destaque
              </label>
              <input
                id="ai-prod-badge"
                type="text"
                value={badge}
                onChange={(e) => setBadge(e.target.value)}
                placeholder="Ex.: Novo, Destaque, Oferta"
                className="mt-1 h-9 w-full rounded-md border border-[#CBD5E1] bg-white px-3 text-xs text-[#0A1628] focus:border-[#C29A42] focus:outline-none"
              />
            </div>

            <div className="sm:col-span-2">
              <label htmlFor="ai-prod-notes" className="block text-[11px] font-semibold text-slate-700">
                Notas rápidas para a IA (opcional — estado, RAM, disco, acessórios incluídos)
              </label>
              <input
                id="ai-prod-notes"
                type="text"
                value={draftNotes}
                onChange={(e) => setDraftNotes(e.target.value)}
                placeholder="Ex.: Semi-novo, bateria boa, carregador original incluído, i5 8GB 256GB SSD"
                className="mt-1 h-9 w-full rounded-md border border-[#CBD5E1] bg-[#F6F8FB] px-3 text-xs text-[#0A1628] focus:border-[#C29A42] focus:outline-none"
              />
            </div>

            <div className="sm:col-span-2">
              <label htmlFor="ai-prod-short" className="block text-[11px] font-semibold text-slate-700">
                Resumo Curto de Venda (1 linha)
              </label>
              <input
                id="ai-prod-short"
                type="text"
                value={shortSummary}
                onChange={(e) => setShortSummary(e.target.value)}
                placeholder="Criado automaticamente pela IA de vendas..."
                className="mt-1 h-9 w-full rounded-md border border-[#CBD5E1] bg-white px-3 text-xs text-[#0A1628] focus:border-[#C29A42] focus:outline-none"
              />
            </div>

            <div className="sm:col-span-2">
              <label htmlFor="ai-prod-desc" className="block text-[11px] font-semibold text-slate-700">
                Descrição Comercial Completa
              </label>
              <textarea
                id="ai-prod-desc"
                rows={3}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Descrição persuasiva optimizada para conversão..."
                className="mt-1 w-full rounded-md border border-[#CBD5E1] bg-white px-3 py-2 text-xs text-[#0A1628] focus:border-[#C29A42] focus:outline-none"
              />
            </div>
          </div>

          {/* Highlights from AI */}
          {highlights.length > 0 && (
            <div className="rounded-lg border border-[#E2E8F0] bg-[#FAF7F0] p-2.5">
              <p className="text-[11px] font-bold text-[#87631B]">Argumentos de Venda gerados:</p>
              <div className="mt-1 flex flex-wrap gap-1.5">
                {highlights.map((h, idx) => (
                  <span
                    key={idx}
                    className="rounded border border-[#C29A42]/40 bg-white px-2 py-0.5 text-[11px] text-[#0A1628]"
                  >
                    ✓ {h}
                  </span>
                ))}
              </div>
            </div>
          )}

          {/* Specs Table */}
          <div className="rounded-lg border border-[#E2E8F0] bg-[#F6F8FB] p-2.5">
            <div className="flex items-center justify-between">
              <p className="text-[11px] font-bold text-[#0A1628]">Especificações Técnicas</p>
              <button
                type="button"
                onClick={handleAddSpec}
                className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#87631B] hover:underline cursor-pointer"
              >
                <Plus className="h-3 w-3" />
                Adicionar linha
              </button>
            </div>
            <div className="mt-2 space-y-1.5">
              {specs.map((sp, idx) => (
                <div key={idx} className="flex items-center gap-1.5">
                  <input
                    type="text"
                    value={sp.label}
                    onChange={(e) =>
                      setSpecs((prev) =>
                        prev.map((item, i) => (i === idx ? { ...item, label: e.target.value } : item))
                      )
                    }
                    placeholder="Característica"
                    className="h-8 w-1/3 rounded border border-[#CBD5E1] bg-white px-2 text-xs text-[#0A1628]"
                  />
                  <input
                    type="text"
                    value={sp.value}
                    onChange={(e) =>
                      setSpecs((prev) =>
                        prev.map((item, i) => (i === idx ? { ...item, value: e.target.value } : item))
                      )
                    }
                    placeholder="Valor"
                    className="h-8 flex-1 rounded border border-[#CBD5E1] bg-white px-2 text-xs text-[#0A1628]"
                  />
                  <button
                    type="button"
                    onClick={() => setSpecs((prev) => prev.filter((_, i) => i !== idx))}
                    aria-label="Remover especificação"
                    className="p-1 text-slate-400 hover:text-rose-600 cursor-pointer"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              ))}
            </div>
          </div>

          {/* Publish / Reset Actions */}
          <div className="flex flex-wrap items-center justify-end gap-2 pt-1">
            <button
              type="button"
              onClick={handleReset}
              className="inline-flex h-9 items-center gap-1.5 rounded-md border border-[#CBD5E1] bg-white px-3 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              Limpar
            </button>

            <button
              type="button"
              onClick={() => void handlePublish()}
              disabled={publishing}
              className="inline-flex h-9 items-center gap-1.5 rounded-md bg-[#0A1628] px-4 text-xs font-bold text-[#E7C980] transition-colors hover:bg-[#1C3356] disabled:opacity-60 cursor-pointer disabled:cursor-not-allowed"
            >
              {publishing ? (
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
              ) : (
                <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
              )}
              {publishing ? 'A traduzir e publicar...' : 'Publicar Produto na Loja'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
