import { useEffect, useState } from 'react';

export interface ConsentState {
  version: 1;
  necessary: true;
  externalMaps: boolean;
  decided: boolean;
  updatedAt: string | null;
}

const STORAGE_KEY = 'cookie_consent_v1';

const DEFAULT_CONSENT: ConsentState = {
  version: 1,
  necessary: true,
  externalMaps: false,
  decided: false,
  updatedAt: null,
};

type Listener = () => void;
const listeners = new Set<Listener>();
let modalOpen = false;

function readStoredConsent(): ConsentState {
  try {
    if (typeof window === 'undefined' || !window.localStorage) {
      return DEFAULT_CONSENT;
    }
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_CONSENT;
    const parsed = JSON.parse(raw);
    if (parsed && parsed.version === 1 && typeof parsed.externalMaps === 'boolean') {
      return {
        version: 1,
        necessary: true,
        externalMaps: parsed.externalMaps,
        decided: true,
        updatedAt: typeof parsed.updatedAt === 'string' ? parsed.updatedAt : null,
      };
    }
    return DEFAULT_CONSENT;
  } catch {
    return DEFAULT_CONSENT;
  }
}

let currentConsent: ConsentState = readStoredConsent();

function notifyListeners() {
  listeners.forEach((listener) => listener());
}

function persistConsent(externalMaps: boolean) {
  const next: ConsentState = {
    version: 1,
    necessary: true,
    externalMaps,
    decided: true,
    updatedAt: new Date().toISOString(),
  };
  currentConsent = next;
  modalOpen = false;
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    }
  } catch {
    // Ignora errori di storage (es. navigazione privata restrittiva)
  }
  notifyListeners();
}

export function acceptAllConsent() {
  persistConsent(true);
}

export function rejectNonEssentialConsent() {
  persistConsent(false);
}

export function saveConsentPreferences(prefs: { externalMaps: boolean }) {
  persistConsent(Boolean(prefs.externalMaps));
}

export function openConsentPreferences() {
  modalOpen = true;
  notifyListeners();
}

export function closeConsentBannerAsReject() {
  persistConsent(false);
}

export function closeConsentModalOnly() {
  modalOpen = false;
  notifyListeners();
}

export function useConsent() {
  const [state, setState] = useState<ConsentState>(() => currentConsent);
  const [isPreferencesOpen, setIsPreferencesOpen] = useState<boolean>(() => modalOpen);

  useEffect(() => {
    const sync = () => {
      setState(currentConsent);
      setIsPreferencesOpen(modalOpen);
    };
    listeners.add(sync);
    sync();
    return () => {
      listeners.delete(sync);
    };
  }, []);

  return {
    consent: state,
    shouldShowBanner: !state.decided || isPreferencesOpen,
    isPreferencesModal: isPreferencesOpen,
    acceptAllConsent,
    rejectNonEssentialConsent,
    saveConsentPreferences,
    openConsentPreferences,
    closeConsentBannerAsReject,
    closeConsentModalOnly,
  };
}
