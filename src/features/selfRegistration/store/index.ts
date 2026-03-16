import { create } from 'zustand';

type SelfRegistrationStore = {
  iccid: string | null;
  msisdn: string | null;
  scanQRRequired: boolean;
  simRetries: number;
  merchantQRRetries: number;
  tcAgreed: boolean;
  /** Dynamsoft Capture Vision license key — fetched from GET /v1/ekyc/guide at runtime */
  dynamsoftLicenseKey: string | null;
  /** Innov8tif OkayCam license key — fetched from GET /v1/ekyc/guide at runtime */
  okaycamLicenseKey: string | null;
  /** Raw captureDocument() result from OkayCam — persisted for backend submission */
  ekycIdResult: Record<string, unknown> | null;
  /** Raw captureSelfie() result from OkayCam — persisted for backend submission */
  ekycFaceResult: Record<string, unknown> | null;

  setIccid: (v: string) => void;
  setMsisdn: (v: string) => void;
  setScanQRRequired: (v: boolean) => void;
  incrementSimRetries: () => void;
  incrementMerchantQRRetries: () => void;
  setTcAgreed: (v: boolean) => void;
  setDynamsoftLicenseKey: (v: string) => void;
  setOkaycamLicenseKey: (v: string) => void;
  setEkycIdResult: (v: Record<string, unknown>) => void;
  setEkycFaceResult: (v: Record<string, unknown>) => void;
  reset: () => void;
};

const initialState = {
  iccid: null,
  msisdn: null,
  scanQRRequired: false,
  simRetries: 0,
  merchantQRRetries: 0,
  tcAgreed: false,
  dynamsoftLicenseKey: null,
  okaycamLicenseKey: null,
  ekycIdResult: null,
  ekycFaceResult: null,
};

export const useSelfRegistrationStore = create<SelfRegistrationStore>((set) => ({
  ...initialState,
  setIccid: (v) => set({ iccid: v }),
  setMsisdn: (v) => set({ msisdn: v }),
  setScanQRRequired: (v) => set({ scanQRRequired: v }),
  incrementSimRetries: () => set((s) => ({ simRetries: s.simRetries + 1 })),
  incrementMerchantQRRetries: () => set((s) => ({ merchantQRRetries: s.merchantQRRetries + 1 })),
  setTcAgreed: (v) => set({ tcAgreed: v }),
  setDynamsoftLicenseKey: (v) => set({ dynamsoftLicenseKey: v }),
  setOkaycamLicenseKey: (v) => set({ okaycamLicenseKey: v }),
  setEkycIdResult: (v) => set({ ekycIdResult: v }),
  setEkycFaceResult: (v) => set({ ekycFaceResult: v }),
  reset: () => set(initialState),
}));
