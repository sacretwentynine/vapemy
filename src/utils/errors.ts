export function getErrorMessage(error: unknown): string {
  return error instanceof Error ? error.message : String(error);
}

export function toAlertText(error: unknown, prefix = ""): string {
  const full = `${prefix}${getErrorMessage(error)}`;
  return full.length > 190 ? `${full.slice(0, 187)}...` : full;
}
