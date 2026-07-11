/**
 * QR code generator.
 *
 * Points the QR at NEXT_PUBLIC_SITE_URL (production) or localhost in dev.
 * Outputs to /public/qr:
 *   qr-code.svg          — vector, any size
 *   qr-code.png          — 1024px, web use
 *   qr-code-print.png    — 4096px, high-resolution print
 *
 * Run with:  npm run qr:generate
 */
import QRCode from "qrcode";
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";

const url = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";
const outDir = path.join(process.cwd(), "public", "qr");

// Brand colours: charcoal modules on cream.
const colors = { dark: "#211C18", light: "#FAF6EE" };

await mkdir(outDir, { recursive: true });

const svg = await QRCode.toString(url, {
  type: "svg",
  errorCorrectionLevel: "H",
  margin: 2,
  color: colors,
});
await writeFile(path.join(outDir, "qr-code.svg"), svg);

await writeFile(
  path.join(outDir, "qr-code.png"),
  await QRCode.toBuffer(url, {
    errorCorrectionLevel: "H",
    margin: 2,
    width: 1024,
    color: colors,
  })
);

await writeFile(
  path.join(outDir, "qr-code-print.png"),
  await QRCode.toBuffer(url, {
    errorCorrectionLevel: "H",
    margin: 2,
    width: 4096,
    color: colors,
  })
);

console.log(`✔ QR codes generated in public/qr → ${url}`);
console.log("  Re-run after changing NEXT_PUBLIC_SITE_URL for production.");
