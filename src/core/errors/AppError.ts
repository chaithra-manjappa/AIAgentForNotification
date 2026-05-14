export class AppError extends Error {
  constructor(
    message: string,
    public readonly code: string,
    public readonly cause?: unknown
  ) {
    super(message);
    this.name = 'AppError';
  }
}

export const toAppError = (error: unknown, fallbackCode = 'unknown') => {
  if (error instanceof AppError) return error;
  if (error instanceof Error) return new AppError(error.message, fallbackCode, error);
  return new AppError('An unexpected error occurred.', fallbackCode, error);
};
