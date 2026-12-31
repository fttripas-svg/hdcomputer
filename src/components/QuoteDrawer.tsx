import { useEffect } from 'react';
import {
  ClipboardList,
  Mail,
  MessageCircle,
  Minus,
  Plus,
  Trash2,
  X,
} from 'lucide-react';
import { buildWhatsAppUrl, formatMZN, SITE_CONFIG } from '../data/siteData';

export interface OrderItem {
  id: string;
  title: string;
  kind: 'service' | 'product';
  price?: number;
  sku?: string;
  quantity: number;
}

interface QuoteDrawerProps {
  isOpen: boolean;
  items: OrderItem[];
  onClose: () => void;
  onUpdateQuantity: (id: string, delta: number) => void;
  onRemoveItem: (id: string) => void;
  onClearItems: () => void;
  onSendToForm: (serviceLabel: string) => void;
  onCheckoutStore?: () => void;
}

export function QuoteDrawer({
  isOpen,
  items,
  onClose,
  onUpdateQuantity,
  onRemoveItem,
  onClearItems,
  onSendToForm,
  onCheckoutStore,
}: QuoteDrawerProps) {
  useEffect(() => {
    if (!isOpen) return;
    const handleKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', handleKey);
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', handleKey);
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const totalCount = items.reduce((sum, item) => sum + item.quantity, 0);
  const storeSubtotal = items.reduce(
    (sum, item) =>
      item.kind === 'product' && item.price ? sum + item.price * item.quantity : sum,
    0
  );
  const hasProducts = items.some((i) => i.kind === 'product');

  const formattedMessage =
    items.length > 0
      ? `Olá! Gostaria de solicitar atendimento/orçamento na HD Computer para os seguintes itens:\n${items
          .map((item, i) => {
            if (item.kind === 'product' && item.price) {
              return `${i + 1}. ${item.title} (${item.quantity}x · ${formatMZN(
                item.price * item.quantity
              )})`;
            }
            return `${i + 1}. ${item.title}`;
          })
          .join('\n')}${
          storeSubtotal > 0
            ? `\n\nTotal estimado da loja: ${formatMZN(storeSubtotal)}`
            : ''
        }`
      : SITE_CONFIG.defaultWhatsappMessage;

  const mailtoHref = `mailto:${SITE_CONFIG.email}?subject=${encodeURIComponent(
    'Pedido de Orçamento / Encomenda — HD Computer'
  )}&body=${encodeURIComponent(formattedMessage)}`;

  const firstServiceItem = items.find((i) => i.kind === 'service');
  const formTargetService = firstServiceItem
    ? firstServiceItem.title
    : 'Outro serviço ou encomenda';

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="quote-drawer-title"
      className="fixed inset-0 z-50 flex justify-end bg-[#060E1A]/65 backdrop-blur-xs"
      onClick={onClose}
    >
      <div
        className="flex h-full w-full max-w-md flex-col bg-white shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-[#E2E8F0] bg-[#0A1628] px-6 py-4 text-white">
          <div className="flex items-center gap-2.5">
            <ClipboardList className="h-5 w-5 text-[#E7C980]" aria-hidden="true" />
            <div>
              <h2 id="quote-drawer-title" className="text-base font-semibold">
                Pedido &amp; Orçamento
              </h2>
              <p className="text-xs text-slate-300 tabular-nums">
                {totalCount} {totalCount === 1 ? 'item selecionado' : 'itens selecionados'}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Fechar lista de pedido"
            className="inline-flex h-9 w-9 items-center justify-center rounded-md border border-white/15 text-white transition-colors hover:bg-white/10 cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto px-6 py-6">
          {items.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center text-center">
              <div className="flex h-14 w-14 items-center justify-center rounded-full border border-[#E2E8F0] bg-[#F6F8FB]">
                <ClipboardList className="h-6 w-6 text-slate-400" aria-hidden="true" />
              </div>
              <p className="mt-4 text-base font-semibold text-[#0A1628]">
                A sua lista está vazia
              </p>
              <p className="mt-2 max-w-xs text-sm leading-relaxed text-slate-600">
                Adicione produtos da Loja, serviços de consultoria, projetos web ou reparação na
                oficina para pedir uma cotação única.
              </p>
              <button
                type="button"
                onClick={onClose}
                className="mt-6 rounded-md bg-[#0A1628] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#1C3356] cursor-pointer"
              >
                Continuar a explorar
              </button>
            </div>
          ) : (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <p className="text-xs font-medium text-slate-500">
                  Itens e serviços selecionados
                </p>
                <button
                  type="button"
                  onClick={onClearItems}
                  className="text-xs font-medium text-slate-500 underline underline-offset-2 transition-colors hover:text-red-700 cursor-pointer"
                >
                  Limpar lista
                </button>
              </div>

              <ul className="divide-y divide-[#E2E8F0] rounded-xl border border-[#E2E8F0]">
                {items.map((item) => (
                  <li key={item.id} className="px-4 py-3.5">
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <p className="text-sm font-semibold text-[#0A1628]">{item.title}</p>
                        {item.kind === 'product' && item.price ? (
                          <p className="mt-0.5 text-xs text-slate-500 tabular-nums">
                            {item.sku ? `${item.sku} · ` : ''}
                            {formatMZN(item.price)} / un.
                          </p>
                        ) : (
                          <p className="mt-0.5 text-xs text-slate-500">Serviço / Projeto</p>
                        )}
                      </div>

                      <button
                        type="button"
                        onClick={() => onRemoveItem(item.id)}
                        aria-label={`Remover ${item.title}`}
                        className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-md text-slate-400 transition-colors hover:bg-red-50 hover:text-red-700 cursor-pointer"
                      >
                        <Trash2 className="h-4 w-4" aria-hidden="true" />
                      </button>
                    </div>

                    {item.kind === 'product' && item.price && (
                      <div className="mt-3 flex items-center justify-between">
                        <div className="inline-flex items-center rounded-md border border-[#CBD5E1] bg-[#F6F8FB]">
                          <button
                            type="button"
                            onClick={() => onUpdateQuantity(item.id, -1)}
                            aria-label={`Diminuir quantidade de ${item.title}`}
                            className="inline-flex h-7 w-7 items-center justify-center text-[#0A1628] hover:bg-white cursor-pointer"
                          >
                            <Minus className="h-3 w-3" />
                          </button>
                          <span className="font-mono-num min-w-7 text-center text-xs font-semibold text-[#0A1628] tabular-nums">
                            {item.quantity}
                          </span>
                          <button
                            type="button"
                            onClick={() => onUpdateQuantity(item.id, 1)}
                            aria-label={`Aumentar quantidade de ${item.title}`}
                            className="inline-flex h-7 w-7 items-center justify-center text-[#0A1628] hover:bg-white cursor-pointer"
                          >
                            <Plus className="h-3 w-3" />
                          </button>
                        </div>

                        <span className="font-mono-num text-sm font-bold text-[#0A1628] tabular-nums">
                          {formatMZN(item.price * item.quantity)}
                        </span>
                      </div>
                    )}
                  </li>
                ))}
              </ul>

              {hasProducts && storeSubtotal > 0 && (
                <div className="flex items-baseline justify-between rounded-xl border border-[#E2E8F0] bg-[#F6F8FB] px-4 py-3">
                  <span className="text-xs font-semibold text-slate-600">
                    Total estimado da loja
                  </span>
                  <span className="font-mono-num text-lg font-bold text-[#0A1628] tabular-nums">
                    {formatMZN(storeSubtotal)}
                  </span>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Footer actions */}
        {items.length > 0 && (
          <div className="space-y-2.5 border-t border-[#E2E8F0] bg-[#F6F8FB] px-6 py-5">
            {hasProducts && onCheckoutStore && (
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onCheckoutStore();
                }}
                className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-md bg-[#0A1628] px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#1C3356] cursor-pointer"
              >
                <ClipboardList className="h-4 w-4 text-[#E7C980]" />
                Finalizar Encomenda Online ({formatMZN(storeSubtotal)})
              </button>
            )}

            <a
              href={buildWhatsAppUrl(formattedMessage)}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-md bg-[#C29A42] px-4 py-2.5 text-sm font-semibold text-[#060E1A] transition-colors hover:bg-[#D4B05C]"
            >
              <MessageCircle className="h-4 w-4" aria-hidden="true" />
              Finalizar pedido no WhatsApp
            </a>

            <button
              type="button"
              onClick={() => {
                onClose();
                onSendToForm(formTargetService);
              }}
              className="inline-flex min-h-[42px] w-full items-center justify-center gap-2 rounded-md bg-[#0A1628] px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-[#1C3356] cursor-pointer"
            >
              Preencher formulário
            </button>

            <a
              href={mailtoHref}
              className="inline-flex min-h-[40px] w-full items-center justify-center gap-2 rounded-md border border-[#CBD5E1] bg-white px-4 py-2 text-sm font-medium text-[#0A1628] transition-colors hover:bg-slate-50"
            >
              <Mail className="h-4 w-4 text-[#87631B]" aria-hidden="true" />
              Enviar por E-mail
            </a>
          </div>
        )}
      </div>
    </div>
  );
}
