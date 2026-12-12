export type ProblemBody = {
  title?: string;
  errors?: Record<string, string[]>;
};

export class ApiError extends Error {
  status: number;
  errors: Record<string, string[]>;

  constructor(
    status: number,
    message: string,
    errors: Record<string, string[]> = {},
  ) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.errors = errors;
  }
}

const SHOWN_STATUSES = new Set([401, 409, 429]);

export function getErrorMessage(error: unknown, fallback: string): string {
  if (!(error instanceof ApiError)) {
    return "Failed to complete the request. Check your connection and try again";
  }
  if (error.status >= 500) {
    return "A server error occurred. Please try again later";
  }
  if (SHOWN_STATUSES.has(error.status) && error.message) {
    return error.message;
  }
  return fallback;
}

export function getMissingFields(error: unknown): string[] {
  if (error instanceof ApiError && error.status === 400) {
    return error.errors.missing ?? [];
  }
  return [];
}