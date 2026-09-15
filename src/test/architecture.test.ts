import { describe, it, expect } from "vitest";
import fs from "node:fs";
import path from "node:path";

// Helper for recursive dir reading
function readDirRecursive(dir: string, fileList: string[] = []): string[] {
  if (!fs.existsSync(dir)) return fileList;
  const files = fs.readdirSync(dir);
  for (const file of files) {
    const filePath = path.join(dir, file);
    if (fs.statSync(filePath).isDirectory()) {
      readDirRecursive(filePath, fileList);
    } else {
      fileList.push(filePath);
    }
  }
  return fileList;
}

describe("Agent Architecture Constraints", () => {
  const srcDir = path.resolve(__dirname, "../../src");

  it("should not contain generic index files with logic (Grepability rule)", () => {
    // Agents should not hide logic in index.ts files. They should be used for exporting only.
    const allFiles = readDirRecursive(srcDir);
    const indexFiles = allFiles.filter((f) => path.basename(f).startsWith("index.t"));

    for (const indexFile of indexFiles) {
      const content = fs.readFileSync(indexFile, "utf-8");
      // Basic check: index files should mostly just export stuff, not have big implementations.
      // If it's more than 50 lines, it's suspicious for an index file under Grepability rules.
      const lineCount = content.split("\n").length;
      expect(lineCount, `File ${indexFile} is too large for an index file (${lineCount} lines). Rename it to a specific feature name for better Grepability.`).toBeLessThanOrEqual(50);
    }
  });

  it("should maintain Deep Modules logic (no overly small utility files)", () => {
    const libDir = path.join(srcDir, "lib");
    if (!fs.existsSync(libDir)) return;
    const libFiles = readDirRecursive(libDir).filter((f) => f.endsWith(".ts"));

    for (const libFile of libFiles) {
      const content = fs.readFileSync(libFile, "utf-8");
      const lineCount = content.split("\n").length;
      // If a module in lib is less than 5 lines, it's likely just noise.
      if (lineCount < 5 && content.trim() !== "") {
         console.warn(`Warning: ${libFile} is very short (${lineCount} lines). Consider merging into a deeper module.`);
      }
    }
  });

  it("should enforce maximum file length constraint (< 1000 lines)", () => {
    const allFiles = readDirRecursive(srcDir).filter(
      (f) => (f.endsWith(".ts") || f.endsWith(".tsx")) && !f.includes("node_modules")
    );

    for (const file of allFiles) {
      const content = fs.readFileSync(file, "utf-8");
      const lines = content.split("\n").filter((line) => line.trim() !== "").length;
      expect(
        lines,
        `File ${file} has ${lines} lines of code, exceeding the 1000-line threshold. Refactor into smaller, focused modules.`
      ).toBeLessThanOrEqual(1000);
    }
  });
});
