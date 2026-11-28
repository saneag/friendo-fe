import { isAxiosError } from 'axios';

interface IApiErrorBody {
  message?: string;
  errors?: { msg?: string }[];
}

export const getApiErrorMessage = (error: unknown, fallback: string) => {
  const data = isAxiosError(error)
    ? (error.response?.data as IApiErrorBody | undefined)
    : undefined;
  return data?.message ?? data?.errors?.[0]?.msg ?? fallback;
};
