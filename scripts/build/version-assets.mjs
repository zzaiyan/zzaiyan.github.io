// Version the compiled files so content-only deployments reuse cached CSS and JS.
import { createHash } from "node:crypto";
import { readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const directory = process.argv[2] || "_site";
const index = join(directory, "index.html");
const html = readFileSync(index, "utf8").replace(
  /\b(?:href|src)="\/[^"]*?(theme\/(?:styles|js|icons)\/[\w.-]+\.(?:css|js|svg))"/g,
  (attribute, file) => {
    const hash = createHash("sha256").update(readFileSync(join(directory, file))).digest("hex");
    return attribute.slice(0, -1) + "?v=" + hash.slice(0, 12) + '"';
  },
);
writeFileSync(index, html);
