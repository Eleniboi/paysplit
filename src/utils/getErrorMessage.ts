export function getErrorMessage(
  message: unknown,
  fallback = 'Something went wrong. Please try again.',
): string {
  if (Array.isArray(message)) {
    const messages = message
      .filter((item): item is string => typeof item === 'string')
      .map((item) => item.trim())
      .filter(Boolean);

    return messages.length > 0 ? messages.join('\n') : fallback;
  }

  if (typeof message === 'string' && message.trim()) {
    return message;
  }

  return fallback;
}
