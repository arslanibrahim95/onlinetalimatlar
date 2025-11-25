import { describe, it, expect } from "vitest";
import { parseFile } from "../file-parser";

describe("file-parser", () => {
  it("should throw an error for unsupported file types", async () => {
    const buffer = Buffer.from("this is a text file");
    const mimeType = "text/plain";
    await expect(parseFile({ buffer, mimeType })).rejects.toThrow(
      "Unsupported file type"
    );
  });
});
