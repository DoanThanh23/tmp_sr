import type { AxiosInstance } from 'axios';
import type { CardDetailsResponse, StoreQRResponse } from '../types';

/**
 * GET /v1/ekyc/guide
 * Fetches registration guide content (steps, T&C text) from CMS/backend.
 */
export async function fetchRegistrationGuide(_http: AxiosInstance) {
  // Mock — real: GET /v1/ekyc/guide
  // In production, the backend returns platform-specific Dynamsoft license keys
  // and the OkayCam license key (fetched at runtime, not bundled).
  return {
    steps: ['SIM Verification', 'ID Verification', 'Facial Recognition'],
    termsUrl: 'https://www.u.com.my/terms',
    privacyUrl: 'https://www.u.com.my/privacy',
    /** Dynamsoft Capture Vision license — replace with real key from backend */
    dynamsoftLicenseKey: 'DLS2eyJvcmdhbml6YXRpb25JRCI6IjIwMDAwMSJ9',
    /** Innov8tif OkayCam license — replace with real key from backend */
    okaycamLicenseKey: 'OKAYCAM_LICENSE_KEY_FROM_BACKEND',
    termsContent: [
      'I declare and confirm as follows:',
      '',
      'a) I agree to subscribe to the Services provided by U Mobile Sdn. Bhd. ("U Mobile");',
      '',
      'b) I have read and agree to be bound by the Terms & Conditions including any amendments made or to be made to them and where applicable, any additional terms and conditions in U Mobile\'s product information brochure, promotion and website;',
      '',
      'c) I will be liable for all application costs, charges or expenses if I choose to receive any of the Services;',
      '',
      'd) I have given my consent for U Mobile to collect, record, hold, store and disclose my personal information for purposes which are necessary or related to the provision of Service by U Mobile according to U Mobile\'s Privacy Notice.',
    ].join('\n'),
  };
}

/**
 * POST /v1/ekyc/card-details
 * Validates scanned SIM ICCID with ZSmart CRM.
 * Returns scanQR flag and MSISDN on success.
 *
 * Error codes:
 *   DBEP0079 — SIM card status invalid
 *   DBEP0429 — SIM already used
 *   DBEP0070 — Max prepaid line count exceeded
 */
export async function validateSimBarcode(
  _http: AxiosInstance,
  iccid: string,
): Promise<CardDetailsResponse> {
  // Mock — simulate network latency
  await new Promise<void>((r) => setTimeout(r, 1000));

  if (iccid === 'INVALID') {
    return { valid: false, scanQRRequired: false, errorCode: 'DBEP0079' };
  }
  return {
    valid: true,
    // ICCIDs ending in '_QR' trigger the merchant QR flow
    scanQRRequired: iccid.includes('_QR'),
    msisdn: '601' + Math.floor(10_000_000 + Math.random() * 90_000_000),
  };
}

/**
 * POST /v1/ekyc/store-qr
 * Submits scanned merchant QR code for sales channel attribution in CRM.
 */
export async function submitStoreQR(
  _http: AxiosInstance,
  _iccid: string,
  qrData: string,
): Promise<StoreQRResponse> {
  // Mock
  await new Promise<void>((r) => setTimeout(r, 800));
  return { success: qrData !== 'INVALID_QR' };
}
