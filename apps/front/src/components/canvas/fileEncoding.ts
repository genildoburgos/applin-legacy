/**
 * Converts a File object to a base64 data URI string
 * for localStorage persistence across page transitions.
 */
export async function fileToBase64(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = () => reject(reader.error || new Error('Failed to read file'));
    reader.readAsDataURL(file);
  });
}

/**
 * Reconstructs a File object from a base64 data URI.
 */
export function base64ToFile(dataUri: string, fileName: string, mimeType: string): File {
  const [, base64] = dataUri.split(',');
  const byteChars = atob(base64);
  const byteArray = new Uint8Array(byteChars.length);
  for (let i = 0; i < byteChars.length; i++) {
    byteArray[i] = byteChars.charCodeAt(i);
  }
  return new File([byteArray], fileName, { type: mimeType });
}
