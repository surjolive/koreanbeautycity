const storagePrefix = 'kbc:';

export function readLocal<T>(key: string, fallback: T): T {
  try {
    const value = window.localStorage.getItem(`${storagePrefix}${key}`);
    return value ? (JSON.parse(value) as T) : fallback;
  } catch {
    return fallback;
  }
}

export function writeLocal<T>(key: string, value: T): void {
  try {
    window.localStorage.setItem(`${storagePrefix}${key}`, JSON.stringify(value));
  } catch {
    // Storage can be unavailable in private browsing or when quota is exhausted.
  }
}

export function downloadJson(filename: string, value: unknown): void {
  const blob = new Blob([JSON.stringify(value, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  link.click();
  URL.revokeObjectURL(url);
}
