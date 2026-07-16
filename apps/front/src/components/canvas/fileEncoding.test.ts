import { describe, expect, it } from 'vitest';
import { fileToBase64, base64ToFile } from './fileEncoding';

describe('fileEncoding', () => {
  it('encodes and decodes File round-trip successfully', async () => {
    // Create a mock binary file content
    const content = new TextEncoder().encode('Hello, this is a mock file content.');
    const originalFile = new File([content], 'my-cv.pdf', { type: 'application/pdf' });

    // Encode to base64
    const base64Str = await fileToBase64(originalFile);
    expect(base64Str).toContain('data:application/pdf;base64,');

    // Decode back to File
    const restoredFile = base64ToFile(base64Str, originalFile.name, originalFile.type);

    // Verify properties
    expect(restoredFile.name).toBe(originalFile.name);
    expect(restoredFile.type).toBe(originalFile.type);
    expect(restoredFile.size).toBe(originalFile.size);

    // Read back and compare content
    const restoredContent = await new Promise<string>((resolve) => {
      const restoredReader = new FileReader();
      restoredReader.onload = () => resolve(restoredReader.result as string);
      restoredReader.readAsText(restoredFile);
    });

    expect(restoredContent).toBe('Hello, this is a mock file content.');
  });
});
