import {
  collection,
  doc,
  getDoc,
  limit,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  updateDoc,
  writeBatch,
  type Unsubscribe,
} from 'firebase/firestore';
import { auth, db } from './firebase';
import { autoTranslateInBackground } from './autoTranslateService';

export type StoreDeliveryMethod =
  | 'Levantamento na Oficina'
  | 'Entrega Expresso Maputo/Matola'
  | 'Envio Nacional Transportadora';

export type StorePaymentMethod =
  | 'M-Pesa'
  | 'E-Mola'
  | 'Transferência Bancária'
  | 'Pagamento no Levantamento / POS';

export type StorePaymentStatus = 'Pendente' | 'Confirmado' | 'Reembolsado';

export type StoreOrderStatusType =
  | 'Pendente'
  | 'Confirmado'
  | 'Em preparação'
  | 'Em rota de entrega'
  | 'Pronto para levantamento'
  | 'Concluído'
  | 'Cancelado';

export interface StoreOrderItemRecord {
  id: string;
  name: string;
  sku?: string;
  category?: string;
  price: number;
  quantity: number;
}

export interface StoreOrderHistoryItem {
  action: string;
  author: string;
  note: string;
  dateIso: string;
}

export interface StoreOrderRecord {
  orderCode: string;
  clientName: string;
  phone: string;
  email: string;
  deliveryAddress: string;
  deliveryMethod: StoreDeliveryMethod;
  deliveryCost: number;
  paymentMethod: StorePaymentMethod;
  paymentStatus: StorePaymentStatus;
  orderStatus: StoreOrderStatusType;
  items: StoreOrderItemRecord[];
  subtotal: number;
  totalAmount: number;
  notes: string;
  adminNotes: string;
  history: StoreOrderHistoryItem[];
  ownerUid: string;
  createdAt: string;
  updatedAt: string;
}

export interface StoreOrderStatusRecord {
  orderCode: string;
  deliveryMethod: StoreDeliveryMethod;
  paymentMethod: StorePaymentMethod;
  paymentStatus: StorePaymentStatus;
  orderStatus: StoreOrderStatusType;
  itemsSummary: string;
  itemCount: number;
  totalAmount: number;
  history: StoreOrderHistoryItem[];
  createdAt: string;
  updatedAt: string;
}

export interface CreateStoreOrderInput {
  clientName: string;
  phone: string;
  email: string;
  deliveryAddress: string;
  deliveryMethod: StoreDeliveryMethod;
  deliveryCost: number;
  paymentMethod: StorePaymentMethod;
  items: StoreOrderItemRecord[];
  subtotal: number;
  totalAmount: number;
  notes?: string;
}

export function normalizeOrderCode(input: string): string {
  return input
    .trim()
    .toUpperCase()
    .replace(/[^A-Z0-9-]/g, '');
}

export function generateStoreOrderCode(): string {
  const year = new Date().getFullYear();
  const randomPart = Math.random().toString(36).substring(2, 6).toUpperCase();
  return `HDC-LOJA-${year}-${randomPart}`;
}

export function getDeliveryCost(method: StoreDeliveryMethod): number {
  switch (method) {
    case 'Levantamento na Oficina':
      return 0;
    case 'Entrega Expresso Maputo/Matola':
      return 500;
    case 'Envio Nacional Transportadora':
      return 1500;
    default:
      return 0;
  }
}

export async function submitStoreOrder(input: CreateStoreOrderInput): Promise<string> {
  const orderCode = generateStoreOrderCode();
  const dateIso = new Date().toISOString();
  const ownerUid = auth.currentUser?.uid ?? '';

  const initialHistory: StoreOrderHistoryItem[] = [
    {
      action: 'Encomenda Submetida',
      author: input.clientName.trim(),
      note: `Encomenda de ${input.items.length} produto(s) via loja online. Método de entrega: ${input.deliveryMethod}.`,
      dateIso,
    },
  ];

  const itemsSummary = input.items
    .map((item) => `${item.name} (${item.quantity}x)`)
    .join(', ')
    .slice(0, 280);

  const totalItemCount = input.items.reduce((sum, item) => sum + item.quantity, 0);

  const cleanOrder: Record<string, unknown> = {
    orderCode,
    clientName: input.clientName.trim(),
    phone: input.phone.trim(),
    email: input.email.trim(),
    deliveryAddress: input.deliveryAddress.trim() || 'Levantamento no balcão HD Computer',
    deliveryMethod: input.deliveryMethod,
    deliveryCost: input.deliveryCost,
    paymentMethod: input.paymentMethod,
    paymentStatus: 'Pendente',
    orderStatus: 'Pendente',
    items: input.items.map((item) => ({
      id: item.id,
      name: item.name.slice(0, 160),
      price: Math.max(0, Math.round(item.price)),
      quantity: Math.max(1, Math.min(100, item.quantity)),
    })),
    subtotal: Math.max(0, Math.round(input.subtotal)),
    totalAmount: Math.max(0, Math.round(input.totalAmount)),
    notes: (input.notes ?? '').trim().slice(0, 1000),
    adminNotes: '',
    history: initialHistory,
    ownerUid,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };

  const cleanStatus: Record<string, unknown> = {
    orderCode,
    deliveryMethod: input.deliveryMethod,
    paymentMethod: input.paymentMethod,
    paymentStatus: 'Pendente',
    orderStatus: 'Pendente',
    itemsSummary,
    itemCount: totalItemCount,
    totalAmount: Math.max(0, Math.round(input.totalAmount)),
    history: initialHistory,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };

  try {
    const batch = writeBatch(db);
    const privateRef = doc(db, 'storeOrders', orderCode);
    const publicRef = doc(db, 'storeOrderStatus', orderCode);
    batch.set(privateRef, cleanOrder);
    batch.set(publicRef, cleanStatus);
    await batch.commit();
  } catch (err) {
    console.warn('[storeService] Firestore write failed, saving to local fallback storage:', err);
    try {
      const localOrders = JSON.parse(localStorage.getItem('hdc_store_orders') || '[]');
      localOrders.unshift({
        ...cleanOrder,
        createdAt: dateIso,
        updatedAt: dateIso,
      });
      localStorage.setItem('hdc_store_orders', JSON.stringify(localOrders));

      const localStatus = JSON.parse(localStorage.getItem('hdc_store_orders_status') || '{}');
      localStatus[orderCode] = {
        ...cleanStatus,
        createdAt: dateIso,
        updatedAt: dateIso,
      };
      localStorage.setItem('hdc_store_orders_status', JSON.stringify(localStatus));
    } catch {
      // ignore
    }
  }
  const cleanNotes = String(cleanOrder.notes ?? '').trim();
  if (cleanNotes) {
    autoTranslateInBackground({ notes: cleanNotes });
  }

  return orderCode;
}

export async function trackStoreOrder(orderCode: string): Promise<StoreOrderStatusRecord | null> {
  const cleanCode = normalizeOrderCode(orderCode);
  if (!cleanCode) return null;

  try {
    const publicRef = doc(db, 'storeOrderStatus', cleanCode);
    const snap = await getDoc(publicRef);
    if (snap.exists()) {
      const data = snap.data();
      return {
        orderCode: data.orderCode ?? cleanCode,
        deliveryMethod: data.deliveryMethod ?? 'Levantamento na Oficina',
        paymentMethod: data.paymentMethod ?? 'M-Pesa',
        paymentStatus: data.paymentStatus ?? 'Pendente',
        orderStatus: data.orderStatus ?? 'Pendente',
        itemsSummary: data.itemsSummary ?? '',
        itemCount: data.itemCount ?? 1,
        totalAmount: data.totalAmount ?? 0,
        history: Array.isArray(data.history) ? data.history : [],
        createdAt: data.createdAt?.toDate ? data.createdAt.toDate().toISOString() : new Date().toISOString(),
        updatedAt: data.updatedAt?.toDate ? data.updatedAt.toDate().toISOString() : new Date().toISOString(),
      };
    }
  } catch (err) {
    console.warn('[storeService] Remote track failed, checking local storage:', err);
  }

  // Fallback check
  try {
    const localStatus = JSON.parse(localStorage.getItem('hdc_store_orders_status') || '{}');
    if (localStatus[cleanCode]) {
      return localStatus[cleanCode];
    }
  } catch {
    // ignore
  }

  return null;
}

export function subscribeStoreOrders(
  onOrders: (orders: StoreOrderRecord[]) => void,
  onError?: (err: Error) => void
): Unsubscribe {
  if (!auth.currentUser) {
    try {
      const localOrders = JSON.parse(localStorage.getItem('hdc_store_orders') || '[]');
      onOrders(localOrders);
    } catch {
      onOrders([]);
    }
    return () => {};
  }

  try {
    const q = query(collection(db, 'storeOrders'), orderBy('createdAt', 'desc'), limit(50));
    return onSnapshot(
      q,
      (snap) => {
        const list: StoreOrderRecord[] = [];
        snap.forEach((docSnap) => {
          const d = docSnap.data();
          list.push({
            orderCode: d.orderCode ?? docSnap.id,
            clientName: d.clientName ?? '',
            phone: d.phone ?? '',
            email: d.email ?? '',
            deliveryAddress: d.deliveryAddress ?? '',
            deliveryMethod: d.deliveryMethod ?? 'Levantamento na Oficina',
            deliveryCost: d.deliveryCost ?? 0,
            paymentMethod: d.paymentMethod ?? 'M-Pesa',
            paymentStatus: d.paymentStatus ?? 'Pendente',
            orderStatus: d.orderStatus ?? 'Pendente',
            items: Array.isArray(d.items) ? d.items : [],
            subtotal: d.subtotal ?? 0,
            totalAmount: d.totalAmount ?? 0,
            notes: d.notes ?? '',
            adminNotes: d.adminNotes ?? '',
            history: Array.isArray(d.history) ? d.history : [],
            ownerUid: d.ownerUid ?? '',
            createdAt: d.createdAt?.toDate ? d.createdAt.toDate().toISOString() : new Date().toISOString(),
            updatedAt: d.updatedAt?.toDate ? d.updatedAt.toDate().toISOString() : new Date().toISOString(),
          });
        });

        // Also merge local orders if any
        try {
          const localOrders = JSON.parse(localStorage.getItem('hdc_store_orders') || '[]');
          const remoteCodes = new Set(list.map((o) => o.orderCode));
          for (const loc of localOrders) {
            if (!remoteCodes.has(loc.orderCode)) {
              list.push(loc);
            }
          }
        } catch {
          // ignore
        }

        onOrders(list);
      },
      (err) => {
        console.warn('[storeService] Remote onSnapshot failed, loading local orders:', err);
        try {
          const localOrders = JSON.parse(localStorage.getItem('hdc_store_orders') || '[]');
          onOrders(localOrders);
        } catch {
          onOrders([]);
        }
        onError?.(err);
      }
    );
  } catch (err) {
    try {
      const localOrders = JSON.parse(localStorage.getItem('hdc_store_orders') || '[]');
      onOrders(localOrders);
    } catch {
      onOrders([]);
    }
    return () => {};
  }
}

export async function updateStoreOrderStatus(
  orderCode: string,
  updates: {
    orderStatus?: StoreOrderStatusType;
    paymentStatus?: StorePaymentStatus;
    adminNotes?: string;
    authorName?: string;
    note?: string;
  }
): Promise<void> {
  const dateIso = new Date().toISOString();
  const author = updates.authorName || 'Administrador HD Computer';
  const actionText = `Estado atualizado para: ${updates.orderStatus ?? 'Atualização'} · Pagamento: ${
    updates.paymentStatus ?? 'Mantido'
  }`;

  const historyItem: StoreOrderHistoryItem = {
    action: actionText,
    author,
    note: updates.note || updates.adminNotes || 'Alteração realizada pelo painel de gestão de vendas.',
    dateIso,
  };

  try {
    const privateRef = doc(db, 'storeOrders', orderCode);
    const publicRef = doc(db, 'storeOrderStatus', orderCode);

    const privDoc = await getDoc(privateRef);
    const currentHist: StoreOrderHistoryItem[] = privDoc.exists()
      ? privDoc.data().history || []
      : [];
    const nextHist = [historyItem, ...currentHist].slice(0, 20);

    const privatePayload: Record<string, unknown> = {
      updatedAt: serverTimestamp(),
      history: nextHist,
    };
    if (updates.orderStatus) privatePayload.orderStatus = updates.orderStatus;
    if (updates.paymentStatus) privatePayload.paymentStatus = updates.paymentStatus;
    if (updates.adminNotes !== undefined) privatePayload.adminNotes = updates.adminNotes;

    const publicPayload: Record<string, unknown> = {
      updatedAt: serverTimestamp(),
      history: nextHist,
    };
    if (updates.orderStatus) publicPayload.orderStatus = updates.orderStatus;
    if (updates.paymentStatus) publicPayload.paymentStatus = updates.paymentStatus;

    const batch = writeBatch(db);
    batch.update(privateRef, privatePayload);
    batch.update(publicRef, publicPayload);
    await batch.commit();
  } catch (err) {
    console.warn('[storeService] Remote status update failed, saving locally:', err);
    try {
      const localOrders: StoreOrderRecord[] = JSON.parse(localStorage.getItem('hdc_store_orders') || '[]');
      const idx = localOrders.findIndex((o) => o.orderCode === orderCode);
      if (idx >= 0) {
        if (updates.orderStatus) localOrders[idx].orderStatus = updates.orderStatus;
        if (updates.paymentStatus) localOrders[idx].paymentStatus = updates.paymentStatus;
        if (updates.adminNotes !== undefined) localOrders[idx].adminNotes = updates.adminNotes;
        localOrders[idx].updatedAt = dateIso;
        localOrders[idx].history = [historyItem, ...(localOrders[idx].history || [])].slice(0, 20);
        localStorage.setItem('hdc_store_orders', JSON.stringify(localOrders));
      }

      const localStatus = JSON.parse(localStorage.getItem('hdc_store_orders_status') || '{}');
      if (localStatus[orderCode]) {
        if (updates.orderStatus) localStatus[orderCode].orderStatus = updates.orderStatus;
        if (updates.paymentStatus) localStatus[orderCode].paymentStatus = updates.paymentStatus;
        localStatus[orderCode].updatedAt = dateIso;
        localStatus[orderCode].history = [historyItem, ...(localStatus[orderCode].history || [])].slice(0, 20);
        localStorage.setItem('hdc_store_orders_status', JSON.stringify(localStatus));
      }
    } catch {
      // ignore
    }
  }
}
