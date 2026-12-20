export function getErrorMessage(
  error: unknown,
  fallback = 'Terjadi kesalahan. Silakan coba lagi.',
): string {
  return error instanceof Error && error.message ? error.message : fallback
}
