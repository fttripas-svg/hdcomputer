import {
  browserSessionPersistence,
  createUserWithEmailAndPassword,
  setPersistence,
  signInWithEmailAndPassword,
  updateProfile,
} from 'firebase/auth';
import {
  doc,
  getDoc,
  serverTimestamp,
  setDoc,
} from 'firebase/firestore';
import {
  auth,
  db,
  forceSignOut,
  getFirebaseAuthErrorMessage,
  handleFirestoreError,
  OperationType,
  signInWithFreshGooglePopup,
} from './firebase';

export type ClientAccountType = 'Particular' | 'Empresa' | 'Instituição';
export type AppLanguageCode = 'pt' | 'en' | 'fr' | 'sw' | 'ar';

export interface ClientAccountProfile {
  uid: string;
  fullName: string;
  email: string;
  phone: string;
  company: string;
  city: string;
  accountType: ClientAccountType;
  preferredLanguage: AppLanguageCode;
}

const COLLECTION = 'clientAccounts';

export async function getClientAccountProfile(
  uid: string
): Promise<ClientAccountProfile | null> {
  try {
    const snap = await getDoc(doc(db, COLLECTION, uid));
    if (!snap.exists()) return null;
    const data = snap.data();
    return {
      uid: String(data.uid ?? uid),
      fullName: String(data.fullName ?? ''),
      email: String(data.email ?? ''),
      phone: String(data.phone ?? ''),
      company: String(data.company ?? ''),
      city: String(data.city ?? ''),
      accountType: (['Particular', 'Empresa', 'Instituição'].includes(data.accountType)
        ? data.accountType
        : 'Particular') as ClientAccountType,
      preferredLanguage: (['pt', 'en', 'fr', 'sw', 'ar'].includes(data.preferredLanguage)
        ? data.preferredLanguage
        : 'pt') as AppLanguageCode,
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, `${COLLECTION}/${uid}`);
  }
}

export interface RegisterClientInput {
  fullName: string;
  email: string;
  password: string;
  phone: string;
  company: string;
  city: string;
  accountType: ClientAccountType;
  preferredLanguage: AppLanguageCode;
}

export async function registerClientAccount(
  input: RegisterClientInput
): Promise<ClientAccountProfile> {
  const fullName = input.fullName.trim().slice(0, 120);
  const email = input.email.trim().toLowerCase().slice(0, 160);
  const phone = input.phone.trim().slice(0, 40);
  const company = input.company.trim().slice(0, 120);
  const city = input.city.trim().slice(0, 100);

  if (fullName.length < 2) {
    throw new Error('Introduza o seu nome completo (mínimo 2 caracteres).');
  }
  if (!email.includes('@') || email.length < 5) {
    throw new Error('Introduza um endereço de e-mail válido.');
  }
  if (input.password.length < 6) {
    throw new Error('A palavra-passe deve ter pelo menos 6 caracteres.');
  }

  try {
    await setPersistence(auth, browserSessionPersistence);
  } catch {
    // Continue even if storage persistence API is restricted
  }

  let cred;
  try {
    cred = await createUserWithEmailAndPassword(auth, email, input.password);
  } catch (error) {
    throw new Error(getFirebaseAuthErrorMessage(error));
  }

  const user = cred.user;
  try {
    await updateProfile(user, { displayName: fullName });
  } catch {
    // Non-fatal
  }

  const profile: ClientAccountProfile = {
    uid: user.uid,
    fullName,
    email,
    phone,
    company,
    city,
    accountType: input.accountType,
    preferredLanguage: input.preferredLanguage,
  };

  try {
    await setDoc(doc(db, COLLECTION, user.uid), {
      ...profile,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, `${COLLECTION}/${user.uid}`);
  }

  return profile;
}

export async function signInClientAccount(
  email: string,
  password: string
): Promise<ClientAccountProfile | null> {
  try {
    await setPersistence(auth, browserSessionPersistence);
  } catch {
    // Continue
  }

  let cred;
  try {
    cred = await signInWithEmailAndPassword(auth, email.trim().toLowerCase(), password);
  } catch (error) {
    throw new Error(getFirebaseAuthErrorMessage(error));
  }

  return getClientAccountProfile(cred.user.uid);
}

export async function signInOrRegisterClientWithGoogle(
  preferredLanguage: AppLanguageCode
): Promise<ClientAccountProfile> {
  let cred;
  try {
    cred = await signInWithFreshGooglePopup();
  } catch (error) {
    throw new Error(getFirebaseAuthErrorMessage(error));
  }

  const user = cred.user;
  const existing = await getClientAccountProfile(user.uid);
  if (existing) {
    return existing;
  }

  const profile: ClientAccountProfile = {
    uid: user.uid,
    fullName: (user.displayName || user.email?.split('@')[0] || 'Cliente').slice(0, 120),
    email: (user.email || '').slice(0, 160),
    phone: (user.phoneNumber || '').slice(0, 40),
    company: '',
    city: '',
    accountType: 'Particular',
    preferredLanguage,
  };

  try {
    await setDoc(doc(db, COLLECTION, user.uid), {
      ...profile,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, `${COLLECTION}/${user.uid}`);
  }

  return profile;
}

export async function updateClientPreferredLanguage(
  uid: string,
  profile: ClientAccountProfile,
  language: AppLanguageCode
): Promise<void> {
  try {
    await setDoc(
      doc(db, COLLECTION, uid),
      {
        ...profile,
        preferredLanguage: language,
        updatedAt: serverTimestamp(),
      },
      { merge: true }
    );
  } catch {
    // Non-fatal background preference sync
  }
}

export async function signOutClientAccount(): Promise<void> {
  await forceSignOut();
}
