export type CardDetailsResponse = {
  valid: boolean;
  scanQRRequired: boolean;
  msisdn?: string;
  errorCode?: string;
};

export type StoreQRResponse = {
  success: boolean;
};
