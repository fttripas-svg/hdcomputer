import { initializeApp } from 'firebase/app';
import {
  browserSessionPersistence,
  getAuth,
  GoogleAuthProvider,
  setPersistence,
  signInWithPopup,
  signOut,
  type UserCredential,
} from 'firebase/auth';
import {
  getFirestore,
  initializeFirestore,
  type Firestore,
} from 'firebase/firestore';
import {
  doc as liteDoc,
  getDoc as liteGetDoc,
  getFirestore as getFirestoreLite,
} from 'firebase/firestore/lite';
import firebaseConfig from '../../firebase-applet-config.json';

const app = initializeApp(firebaseConfig);

function createFirestore(): Firestore {
  try {
    return initializeFirestore(
      app,
      {
        experimentalAutoDetectLongPolling: true,
        ignoreUndefinedProperties: true,
      },
      firebaseConfig.firestoreDatabaseId
    );
  } catch {
    return getFirestore(app, firebaseConfig.firestoreDatabaseId);
  }
}

export const db = createFirestore();
const dbLite = getFirestoreLite(app, firebaseConfig.firestoreDatabaseId);
export const auth = getAuth(app);
export const googleProvider = new GoogleAuthProvider();
googleProvider.setCustomParameters({
  prompt: 'select_account',
  max_age: '0',
});

// Keep auth sessions scoped to the active browser session instead of persisting indefinitely.
if (typeof window !== 'undefined') {
  void setPersistence(auth, browserSessionPersistence).catch(() => {
    // Ignore persistence fallback issues in restricted browsers/iframes
  });
}

export async function signInWithFreshGooglePopup(): Promise<UserCredential> {
  try {
    await setPersistence(auth, browserSessionPersistence);
  } catch {
    // Continue sign-in even if storage APIs are restricted
  }
  const freshProvider = new GoogleAuthProvider();
  freshProvider.setCustomParameters({
    prompt: 'select_account',
    max_age: '0',
  });
  return signInWithPopup(auth, freshProvider);
}

export async function forceSignOut(): Promise<void> {
  try {
    await signOut(auth);
  } finally {
    if (typeof window !== 'undefined') {
      const clearStore = (storage: Storage) => {
        try {
          const keysToRemove: string[] = [];
          for (let i = 0; i < storage.length; i++) {
            const k = storage.key(i);
            if (!k) continue;
            if (
              k.startsWith('firebase:authUser:') ||
              k.startsWith('firebase:persistence:') ||
              k === 'hdc_store_auth' ||
              k === 'hdc_workshop_auth'
            ) {
              keysToRemove.push(k);
            }
          }
          for (const k of keysToRemove) {
            storage.removeItem(k);
          }
        } catch {
          // Ignore storage access errors
        }
      };
      clearStore(window.localStorage);
      clearStore(window.sessionStorage);
    }
  }
}

export const ADMIN_BOOTSTRAP_EMAIL = 'fttripas@gmail.com';
export const FIREBASE_AUTH_PROVIDERS_URL = `https://console.firebase.google.com/project/${firebaseConfig.projectId}/authentication/providers`;
export const FIREBASE_AUTH_SETTINGS_URL = `https://console.firebase.google.com/project/${firebaseConfig.projectId}/authentication/settings`;

export function getFirebaseAuthErrorMessage(error: unknown): string {
  const code =
    error && typeof error === 'object' && 'code' in error
      ? String((error as { code?: unknown }).code ?? '')
      : '';
  const rawMessage = error instanceof Error ? error.message : String(error ?? '');

  if (
    code === 'auth/operation-not-allowed' ||
    rawMessage.includes('PASSWORD_LOGIN_DISABLED')
  ) {
    return 'O início de sessão por e-mail e palavra-passe não está activado neste projecto Firebase. Utilize o botão «Continuar com Google» acima ou active «Email/Password» na Consola Firebase (Authentication → Sign-in method).';
  }

  switch (code) {
    case 'auth/invalid-credential':
    case 'auth/wrong-password':
    case 'auth/user-not-found':
      return 'E-mail ou palavra-passe incorretos. Verifique os seus dados ou utilize «Esqueci a palavra-passe».';
    case 'auth/invalid-email':
      return 'O endereço de e-mail introduzido não é válido.';
    case 'auth/missing-password':
      return 'Introduza a sua palavra-passe para iniciar sessão.';
    case 'auth/too-many-requests':
      return 'Demasiadas tentativas de acesso falhadas. Aguarde alguns minutos ou redefina a palavra-passe.';
    case 'auth/user-disabled':
      return 'Esta conta encontra-se desactivada no Firebase Authentication.';
    case 'auth/popup-blocked':
      return 'O navegador bloqueou a janela de início de sessão do Google. Permita pop-ups para este site ou abra o painel num novo separador.';
    case 'auth/popup-closed-by-user':
      return 'A janela de início de sessão foi fechada antes de concluir a autenticação. Tente novamente.';
    case 'auth/cancelled-popup-request':
      return 'Já existe uma janela de autenticação aberta. Feche-a e tente novamente.';
    case 'auth/unauthorized-domain':
      return `O domínio actual (${typeof window !== 'undefined' ? window.location.hostname : ''}) ainda não está autorizado no Firebase Authentication. Adicione-o na Consola Firebase em Authentication → Settings → Authorized domains.`;
    case 'auth/network-request-failed':
      return 'Falha de rede ao contactar os serviços de autenticação da Google. Verifique a sua ligação à internet.';
    case 'auth/web-storage-unsupported':
      return 'O armazenamento local/cookies do navegador está bloqueado (comum em modo privado ou iframe restrito). Abra o painel num novo separador.';
    default:
      return code
        ? `Não foi possível iniciar sessão (${code}). Verifique os dados ou tente novamente.`
        : 'Não foi possível concluir o início de sessão. Verifique os dados ou tente novamente.';
  }
}

type RestProbeResult = 'reachable' | 'config_error' | 'network_error';

async function probeFirestoreRestEndpoint(): Promise<RestProbeResult> {
  if (typeof fetch === 'undefined') return 'network_error';
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), 10000);
  try {
    const url = `https://firestore.googleapis.com/v1/projects/${encodeURIComponent(
      firebaseConfig.projectId
    )}/databases/${encodeURIComponent(
      firebaseConfig.firestoreDatabaseId
    )}/documents/consultancyStatus/HEALTHCHECK1?key=${encodeURIComponent(
      firebaseConfig.apiKey
    )}`;
    const response = await fetch(url, { method: 'GET', signal: controller.signal });
    if (response.status === 200 || response.status === 403) {
      return 'reachable';
    }
    if (response.status === 404) {
      const bodyText = await response.text().catch(() => '');
      // "Document ... not found" confirms the database exists and is reachable.
      if (bodyText.includes('Document ') || !bodyText.toLowerCase().includes('database')) {
        return 'reachable';
      }
      return 'config_error';
    }
    if (response.status === 400 || response.status === 401) {
      return 'config_error';
    }
    return 'network_error';
  } catch {
    return 'network_error';
  } finally {
    clearTimeout(timeoutId);
  }
}

async function testConnection() {
  if (typeof window === 'undefined') {
    return;
  }
  if (typeof navigator !== 'undefined' && navigator.onLine === false) {
    return;
  }

  // Wait briefly for initial render before checking Firestore connectivity
  await new Promise((resolve) => setTimeout(resolve, 1500));

  try {
    // Uses firebase/firestore/lite (direct HTTPS REST, no persistent WebChannel
    // Listen stream) so startup verification never stalls behind buffering proxies
    // or triggers the 10-second OnlineStateTracker offline warning.
    await liteGetDoc(liteDoc(dbLite, 'consultancyStatus', 'HEALTHCHECK1'));
  } catch (error) {
    const code =
      error && typeof error === 'object' && 'code' in error
        ? String((error as { code?: unknown }).code ?? '')
        : '';
    const message = error instanceof Error ? error.message : String(error);

    if (code === 'invalid-argument' || code === 'unauthenticated') {
      console.error('Verifique a configuração do Firebase.');
      return;
    }

    const probe = await probeFirestoreRestEndpoint();
    if (probe === 'config_error') {
      console.error('Verifique a configuração do Firebase.');
    } else if (probe === 'network_error') {
      console.warn(
        `Não foi possível contactar o servidor Firestore neste momento (${code || message}). A aplicação continuará em modo local até restabelecer ligação.`
      );
    }
  }
}

void testConnection();

export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
    tenantId?: string | null;
    providerInfo: {
      providerId?: string | null;
      email?: string | null;
    }[];
  };
}

export function handleFirestoreError(
  error: unknown,
  operationType: OperationType,
  path: string | null
): never {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid ?? null,
      email: auth.currentUser?.email ?? null,
      emailVerified: auth.currentUser?.emailVerified ?? null,
      isAnonymous: auth.currentUser?.isAnonymous ?? null,
      tenantId: auth.currentUser?.tenantId ?? null,
      providerInfo:
        auth.currentUser?.providerData?.map((provider) => ({
          providerId: provider.providerId,
          email: provider.email,
        })) ?? [],
    },
    operationType,
    path,
  };
  console.error('Firestore Error:', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}
