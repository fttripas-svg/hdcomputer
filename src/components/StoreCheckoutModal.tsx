import { useState, type FormEvent } from 'react';
import {
  AlertCircle,
  Building,
  Check,
  CheckCircle2,
  Copy,
  CreditCard,
  MapPin,
  MessageCircle,
  Package,
  Phone,
  ShieldCheck,
  ShoppingBag,
  Truck,
  User,
  X,
} from 'lucide-react';
import {
  buildWhatsAppUrl,
  formatMZN,
  SITE_CONFIG,
  type StoreProduct,
} from '../data/siteData';
import {
  getDeliveryCost,
  submitStoreOrder,
  type StoreDeliveryMethod,
  type StoreOrderItemRecord,
  type StorePaymentMethod,
} from '../lib/storeOrderService';

interface StoreCheckoutModalProps {
  isOpen: boolean;
  onClose: () => void;
  items: StoreOrderItemRecord[];
  onOrderSuccess: (orderCode: string) => void;
}

export function StoreCheckoutModal({
  isOpen,
  onClose,
  items,
  onOrderSuccess,
}: StoreCheckoutModalProps) {
  const [clientName, setClientName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [deliveryAddress, setDeliveryAddress] = useState('');
  const [deliveryMethod, setDeliveryMethod] = useState<StoreDeliveryMethod>('Levantamento na Oficina');
  const [paymentMethod, setPaymentMethod] = useState<StorePaymentMethod>('M-Pesa');
  const [notes, setNotes] = useState('');

  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [submittedOrderCode, setSubmittedOrderCode] = useState<string | null>(null);
  const [copiedCode, setCopiedCode] = useState(false);

  if (!isOpen) return null;

  const subtotal = items.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const deliveryCost = getDeliveryCost(deliveryMethod);
  const totalAmount = subtotal + deliveryCost;

  const handleCopyCode = async (code: string) => {
    try {
      await navigator.clipboard.writeText(code);
      setCopiedCode(true);
      setTimeout(() => setCopiedCode(false), 2200);
    } catch {
      setCopiedCode(false);
    }
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setErrorMsg('');

    if (clientName.trim().length < 2) {
      setErrorMsg('Por favor indique o seu nome completo.');
      return;
    }
    if (phone.trim().length < 7) {
      setErrorMsg('Por favor indique o seu contacto de telefone ou WhatsApp.');
      return;
    }
    if (deliveryMethod !== 'Levantamento na Oficina' && deliveryAddress.trim().length < 4) {
      setErrorMsg('Por favor indique o endereço de entrega (rua, bairro e cidade).');
      return;
    }

    setSubmitting(true);
    try {
      const orderCode = await submitStoreOrder({
        clientName: clientName.trim(),
        phone: phone.trim(),
        email: email.trim(),
        deliveryAddress: deliveryAddress.trim() || 'Levantamento no balcão HD Computer',
        deliveryMethod,
        deliveryCost,
        paymentMethod,
        items,
        subtotal,
        totalAmount,
        notes: notes.trim(),
      });
      setSubmittedOrderCode(orderCode);
      onOrderSuccess(orderCode);
    } catch (err) {
      console.error(err);
      setErrorMsg('Ocorreu um erro ao submeter o pedido. Tente novamente ou finalize via WhatsApp.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="checkout-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#060E1A]/75 p-4 backdrop-blur-xs"
      onClick={onClose}
    >
      <div
        className="max-h-[92vh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-white shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Header */}
        <div className="sticky top-0 z-10 flex items-center justify-between border-b border-[#E2E8F0] bg-[#0A1628] px-6 py-4 text-white">
          <div className="flex items-center gap-2.5">
            <ShoppingBag className="h-5 w-5 text-[#E7C980]" aria-hidden="true" />
            <div>
              <h3 id="checkout-modal-title" className="text-base font-semibold">
                Finalizar Encomenda Online
              </h3>
              <p className="text-xs text-slate-300">
                HD Computer · Tecnologia ao seu alcance
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Fechar checkout"
            className="inline-flex h-9 w-9 items-center justify-center rounded-md border border-white/15 text-white transition-colors hover:bg-white/10 cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {submittedOrderCode ? (
          <div className="p-8 text-center">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-emerald-100 text-emerald-600">
              <CheckCircle2 className="h-9 w-9" />
            </div>

            <h4 className="font-display mt-4 text-2xl font-bold text-[#0A1628]">
              Encomenda Registada com Sucesso!
            </h4>
            <p className="mt-2 text-sm text-slate-600">
              Obrigado, <strong className="text-[#0A1628]">{clientName}</strong>. A sua encomenda foi recebida na HD Computer e a equipa comercial está a preparar os seus artigos.
            </p>

            {/* Order Code Box */}
            <div className="mt-6 rounded-xl border-2 border-[#C29A42] bg-[#FAF7F0] p-5 text-left">
              <p className="text-xs font-semibold uppercase tracking-wider text-[#87631B]">
                Código da Encomenda (guarde para acompanhamento):
              </p>
              <div className="mt-2 flex items-center justify-between gap-3">
                <span className="font-mono-num text-xl font-bold tracking-wide text-[#0A1628]">
                  {submittedOrderCode}
                </span>
                <button
                  type="button"
                  onClick={() => handleCopyCode(submittedOrderCode)}
                  className="inline-flex items-center gap-1.5 rounded-md border border-[#C29A42] bg-white px-3 py-1.5 text-xs font-semibold text-[#87631B] transition-colors hover:bg-[#F6F8FB] cursor-pointer"
                >
                  {copiedCode ? <Check className="h-3.5 w-3.5 text-emerald-600" /> : <Copy className="h-3.5 w-3.5" />}
                  {copiedCode ? 'Copiado!' : 'Copiar'}
                </button>
              </div>
            </div>

            {/* Payment & Delivery Summary */}
            <div className="mt-6 space-y-2 rounded-xl border border-[#E2E8F0] bg-[#F6F8FB] p-5 text-left text-xs text-slate-600">
              <div className="flex justify-between">
                <span>Método de Entrega:</span>
                <strong className="text-[#0A1628]">{deliveryMethod}</strong>
              </div>
              <div className="flex justify-between">
                <span>Forma de Pagamento:</span>
                <strong className="text-[#0A1628]">{paymentMethod}</strong>
              </div>
              <div className="flex justify-between border-t border-[#E2E8F0] pt-2 text-sm font-bold text-[#0A1628]">
                <span>Total a Pagar:</span>
                <span className="font-mono-num text-[#87631B]">{formatMZN(totalAmount)}</span>
              </div>
            </div>

            {/* WhatsApp CTA */}
            <div className="mt-7 flex flex-col gap-3 sm:flex-row">
              <a
                href={buildWhatsAppUrl(
                  `Olá HD Computer! Acabei de submeter a encomenda ${submittedOrderCode}.\nCliente: ${clientName}\nTelefone: ${phone}\nMétodo de Entrega: ${deliveryMethod}\nTotal: ${formatMZN(totalAmount)}.\nAguardo confirmação e dados de entrega!`
                )}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[44px] flex-1 items-center justify-center gap-2 rounded-md bg-[#25D366] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#20ba59]"
              >
                <MessageCircle className="h-4 w-4" />
                Confirmar no WhatsApp
              </a>
              <button
                type="button"
                onClick={onClose}
                className="inline-flex min-h-[44px] items-center justify-center rounded-md border border-[#CBD5E1] bg-white px-5 py-2.5 text-sm font-semibold text-[#0A1628] transition-colors hover:bg-slate-50 cursor-pointer"
              >
                Concluir
              </button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="p-6 sm:p-8">
            {errorMsg && (
              <div className="mb-6 flex items-start gap-2.5 rounded-lg border border-red-200 bg-red-50 p-4 text-xs text-red-700">
                <AlertCircle className="h-4 w-4 shrink-0 text-red-600" />
                <span>{errorMsg}</span>
              </div>
            )}

            {/* Selected Items summary */}
            <div className="mb-6 rounded-xl border border-[#E2E8F0] bg-[#F6F8FB] p-4">
              <p className="text-xs font-semibold text-[#0A1628]">Artigos na Encomenda ({items.length})</p>
              <ul className="mt-2 divide-y divide-[#E2E8F0]">
                {items.map((item) => (
                  <li key={item.id} className="flex items-center justify-between py-2 text-xs">
                    <span className="text-[#0A1628] truncate pr-2">
                      {item.name} <span className="text-slate-500">×{item.quantity}</span>
                    </span>
                    <span className="font-mono-num font-semibold text-[#0A1628] shrink-0">
                      {formatMZN(item.price * item.quantity)}
                    </span>
                  </li>
                ))}
              </ul>
              <div className="mt-3 flex items-center justify-between border-t border-[#E2E8F0] pt-2 text-xs font-semibold text-[#0A1628]">
                <span>Subtotal dos produtos</span>
                <span className="font-mono-num">{formatMZN(subtotal)}</span>
              </div>
            </div>

            {/* Customer Information */}
            <div className="space-y-4">
              <h4 className="text-xs font-bold uppercase tracking-wider text-[#87631B]">
                1. Dados do Cliente
              </h4>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="chk-name" className="block text-xs font-semibold text-slate-700">
                    Nome Completo *
                  </label>
                  <input
                    id="chk-name"
                    type="text"
                    required
                    value={clientName}
                    onChange={(e) => setClientName(e.target.value)}
                    placeholder="Ex.: Carlos Macuácua"
                    className="mt-1 h-10 w-full rounded-md border border-[#CBD5E1] bg-white px-3 text-sm text-[#0A1628] focus:border-[#0A1628] focus:outline-none focus:ring-2 focus:ring-[#C29A42]/20"
                  />
                </div>
                <div>
                  <label htmlFor="chk-phone" className="block text-xs font-semibold text-slate-700">
                    Telefone / WhatsApp *
                  </label>
                  <input
                    id="chk-phone"
                    type="tel"
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="Ex.: +258 84 123 4567"
                    className="mt-1 h-10 w-full rounded-md border border-[#CBD5E1] bg-white px-3 text-sm text-[#0A1628] focus:border-[#0A1628] focus:outline-none focus:ring-2 focus:ring-[#C29A42]/20"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="chk-email" className="block text-xs font-semibold text-slate-700">
                  E-mail (para confirmação de recibo)
                </label>
                <input
                  id="chk-email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Ex.: carlos@empresa.co.mz"
                  className="mt-1 h-10 w-full rounded-md border border-[#CBD5E1] bg-white px-3 text-sm text-[#0A1628] focus:border-[#0A1628] focus:outline-none focus:ring-2 focus:ring-[#C29A42]/20"
                />
              </div>
            </div>

            {/* Delivery Method */}
            <div className="mt-6 space-y-4">
              <h4 className="text-xs font-bold uppercase tracking-wider text-[#87631B]">
                2. Opção de Entrega
              </h4>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                <button
                  type="button"
                  onClick={() => setDeliveryMethod('Levantamento na Oficina')}
                  className={`flex flex-col rounded-xl border p-4 text-left transition-colors cursor-pointer ${
                    deliveryMethod === 'Levantamento na Oficina'
                      ? 'border-[#0A1628] bg-[#FAF7F0] ring-2 ring-[#0A1628]'
                      : 'border-[#E2E8F0] hover:bg-slate-50'
                  }`}
                >
                  <Building className="h-5 w-5 text-[#87631B]" />
                  <span className="mt-2 text-xs font-bold text-[#0A1628]">Levantamento Oficina</span>
                  <span className="mt-0.5 text-[11px] text-slate-500">Balcão Maputo</span>
                  <span className="mt-2 text-xs font-semibold text-emerald-700">Gratuito (0 MT)</span>
                </button>

                <button
                  type="button"
                  onClick={() => setDeliveryMethod('Entrega Expresso Maputo/Matola')}
                  className={`flex flex-col rounded-xl border p-4 text-left transition-colors cursor-pointer ${
                    deliveryMethod === 'Entrega Expresso Maputo/Matola'
                      ? 'border-[#0A1628] bg-[#FAF7F0] ring-2 ring-[#0A1628]'
                      : 'border-[#E2E8F0] hover:bg-slate-50'
                  }`}
                >
                  <Truck className="h-5 w-5 text-[#87631B]" />
                  <span className="mt-2 text-xs font-bold text-[#0A1628]">Expresso Maputo/Matola</span>
                  <span className="mt-0.5 text-[11px] text-slate-500">Entregue no próprio dia</span>
                  <span className="mt-2 text-xs font-semibold text-[#0A1628]">+500 MT</span>
                </button>

                <button
                  type="button"
                  onClick={() => setDeliveryMethod('Envio Nacional Transportadora')}
                  className={`flex flex-col rounded-xl border p-4 text-left transition-colors cursor-pointer ${
                    deliveryMethod === 'Envio Nacional Transportadora'
                      ? 'border-[#0A1628] bg-[#FAF7F0] ring-2 ring-[#0A1628]'
                      : 'border-[#E2E8F0] hover:bg-slate-50'
                  }`}
                >
                  <Package className="h-5 w-5 text-[#87631B]" />
                  <span className="mt-2 text-xs font-bold text-[#0A1628]">Envio Províncias</span>
                  <span className="mt-0.5 text-[11px] text-slate-500">Carga Aérea / Rápida</span>
                  <span className="mt-2 text-xs font-semibold text-[#0A1628]">+1.500 MT</span>
                </button>
              </div>

              {deliveryMethod !== 'Levantamento na Oficina' && (
                <div>
                  <label htmlFor="chk-addr" className="block text-xs font-semibold text-slate-700">
                    Endereço de Entrega Completo *
                  </label>
                  <input
                    id="chk-addr"
                    type="text"
                    required
                    value={deliveryAddress}
                    onChange={(e) => setDeliveryAddress(e.target.value)}
                    placeholder="Ex.: Av. 24 de Julho nº 1234, Bairro da Polana, Maputo"
                    className="mt-1 h-10 w-full rounded-md border border-[#CBD5E1] bg-white px-3 text-sm text-[#0A1628] focus:border-[#0A1628] focus:outline-none focus:ring-2 focus:ring-[#C29A42]/20"
                  />
                </div>
              )}
            </div>

            {/* Payment Method */}
            <div className="mt-6 space-y-4">
              <h4 className="text-xs font-bold uppercase tracking-wider text-[#87631B]">
                3. Modo de Pagamento
              </h4>
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                {(
                  [
                    'M-Pesa',
                    'E-Mola',
                    'Transferência Bancária',
                    'Pagamento no Levantamento / POS',
                  ] as StorePaymentMethod[]
                ).map((method) => (
                  <button
                    key={method}
                    type="button"
                    onClick={() => setPaymentMethod(method)}
                    className={`rounded-xl border p-3 text-center transition-colors cursor-pointer ${
                      paymentMethod === method
                        ? 'border-[#0A1628] bg-[#FAF7F0] ring-2 ring-[#0A1628]'
                        : 'border-[#E2E8F0] hover:bg-slate-50'
                    }`}
                  >
                    <span className="block text-xs font-bold text-[#0A1628]">{method}</span>
                  </button>
                ))}
              </div>

              <div className="rounded-lg border border-[#E2E8F0] bg-[#F6F8FB] p-3 text-xs text-slate-600">
                {paymentMethod === 'M-Pesa' && (
                  <p>
                    Conta M-Pesa Empresarial HD Computer: <strong>+258 84 000 0000</strong>. Após submeter, receberá o código para confirmação.
                  </p>
                )}
                {paymentMethod === 'E-Mola' && (
                  <p>
                    Conta E-Mola HD Computer: <strong>+258 86 000 0000</strong>. Confirmação instantânea.
                  </p>
                )}
                {paymentMethod === 'Transferência Bancária' && (
                  <p>
                    Contas nos principais bancos: <strong>Millennium BIM, BCI e Standard Bank</strong>. Envie o comprovativo via WhatsApp para expedição prioritária.
                  </p>
                )}
                {paymentMethod === 'Pagamento no Levantamento / POS' && (
                  <p>
                    Pague diretamente em numerário ou cartão no nosso balcão ou ao estafeta no momento da receção.
                  </p>
                )}
              </div>
            </div>

            {/* Notes */}
            <div className="mt-6">
              <label htmlFor="chk-notes" className="block text-xs font-semibold text-slate-700">
                Observações ou Instruções Especiais (opcional)
              </label>
              <textarea
                id="chk-notes"
                rows={2}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Ex.: Entregar preferencialmente após as 14h, ou emitir factura com NUIT..."
                className="mt-1 w-full rounded-md border border-[#CBD5E1] bg-white p-3 text-xs text-[#0A1628] focus:border-[#0A1628] focus:outline-none focus:ring-2 focus:ring-[#C29A42]/20"
              />
            </div>

            {/* Total breakdown */}
            <div className="mt-6 flex flex-col gap-2 rounded-xl border border-[#E2E8F0] bg-[#FAF7F0] p-4 text-xs">
              <div className="flex justify-between text-slate-600">
                <span>Subtotal ({items.length} itens)</span>
                <span className="font-mono-num">{formatMZN(subtotal)}</span>
              </div>
              <div className="flex justify-between text-slate-600">
                <span>Custo de Entrega ({deliveryMethod})</span>
                <span className="font-mono-num">{deliveryCost > 0 ? formatMZN(deliveryCost) : 'Gratuito'}</span>
              </div>
              <div className="flex justify-between border-t border-[#E2E8F0] pt-2 text-base font-bold text-[#0A1628]">
                <span>Total a Pagar</span>
                <span className="font-mono-num text-[#87631B]">{formatMZN(totalAmount)}</span>
              </div>
            </div>

            {/* Actions */}
            <div className="mt-7 flex flex-col gap-3 sm:flex-row sm:items-center">
              <button
                type="submit"
                disabled={submitting}
                className="inline-flex min-h-[46px] flex-1 items-center justify-center gap-2 rounded-md bg-[#0A1628] px-6 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#1C3356] disabled:opacity-60 cursor-pointer"
              >
                {submitting ? 'A registar encomenda...' : `Confirmar Encomenda · ${formatMZN(totalAmount)}`}
              </button>
              <button
                type="button"
                onClick={onClose}
                className="inline-flex min-h-[46px] items-center justify-center rounded-md border border-[#CBD5E1] bg-white px-5 py-2.5 text-sm font-semibold text-slate-700 transition-colors hover:bg-slate-50 cursor-pointer"
              >
                Cancelar
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
