import type { NativeStackScreenProps } from '@react-navigation/native-stack';

export type RootStackParamList = {
  SelfRegistrationGuide: undefined;
  ScanSim: undefined;
  /** Step 2 — ID document capture via OkayCam (Innov8tif) */
  EkycId: { msisdn: string; scanQRRequired: boolean };
  /** Step 3 — Selfie / facial recognition via OkayCam (Innov8tif) */
  EkycFace: { msisdn: string; scanQRRequired: boolean };
  RegistrationSuccess: {
    msisdn: string;
    scanQRRequired: boolean;
  };
  ScanMerchantQR: { msisdn: string };
  MerchantQRSuccess: { msisdn: string };
};

export type SelfRegistrationGuideProps = NativeStackScreenProps<RootStackParamList, 'SelfRegistrationGuide'>;
export type ScanSimProps = NativeStackScreenProps<RootStackParamList, 'ScanSim'>;
export type EkycIdProps = NativeStackScreenProps<RootStackParamList, 'EkycId'>;
export type EkycFaceProps = NativeStackScreenProps<RootStackParamList, 'EkycFace'>;
export type RegistrationSuccessProps = NativeStackScreenProps<RootStackParamList, 'RegistrationSuccess'>;
export type ScanMerchantQRProps = NativeStackScreenProps<RootStackParamList, 'ScanMerchantQR'>;
export type MerchantQRSuccessProps = NativeStackScreenProps<RootStackParamList, 'MerchantQRSuccess'>;
