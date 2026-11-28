import { isAxiosError } from 'axios';

export const getApiErrorMessage = (error: unknown, fallback: string) =>
  (isAxiosError(error)
    ? (error.response?.data as { message?: string } | undefined)?.message
    : undefined) ?? fallback;
