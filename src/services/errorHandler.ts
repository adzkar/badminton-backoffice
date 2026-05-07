import { QueryClient } from "@tanstack/react-query";

export class ApiError extends Error {
  constructor(
    message: string,
    public statusCode?: number,
    public responseData?: unknown,
  ) {
    super(message);
    this.name = "ApiError";
  }
}

export const handleApiError = (error: unknown): never => {
  if (error instanceof ApiError) {
    throw error;
  }

  if (error instanceof Error) {
    throw new ApiError(error.message);
  }

  throw new ApiError("An unknown error occurred");
};

export const parseErrorMessage = async (response: Response): Promise<string> => {
  try {
    const data = await response.json();
    return data.message || data.error || `HTTP ${response.status}: ${response.statusText}`;
  } catch {
    return `HTTP ${response.status}: ${response.statusText}`;
  }
};

// Global error handler for 401 unauthorized
export const setupUnauthorizedHandler = (
  queryClient: QueryClient,
  onUnauthorized?: () => void,
): void => {
  const originalFetch = window.fetch;

  window.fetch = async (...args) => {
    const response = await originalFetch(...args);

    if (response.status === 401) {
      queryClient.clear();
      onUnauthorized?.();
    }

    return response;
  };
};
