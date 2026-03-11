export type NormalizedApiError = {
  message: string;
  status?: number;
};

export function normalizeApiError(err: any): NormalizedApiError {
  const status = err?.response?.status;
  const message =
    err?.response?.data?.message ||
    err?.message ||
    'Unknown error';

  return { message, status };
}