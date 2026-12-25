import QRCode from "qrcode";

// QR payload helper - v1 shows the claim code on screen; no outbound mail.
export function couponQrPayload(code: string): string {
  return `EPYEN-COUPON:${code}`;
}

// Real QR SVG - encodes the coupon payload so a phone camera can scan it.
export function couponQrSvg(code: string): string {
  const payload = couponQrPayload(code);
  const qr = QRCode.create(payload, { errorCorrectionLevel: "M" });
  const size = qr.modules.size;
  const cells: string[] = [];
  for (let y = 0; y < size; y += 1) {
    for (let x = 0; x < size; x += 1) {
      if (!qr.modules.get(y, x)) continue;
      cells.push(`<rect x="${x}" y="${y}" width="1" height="1" />`);
    }
  }
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${size} ${size}" role="img" aria-label="QR ${code}" data-qr-payload="${payload}">${cells.join("")}</svg>`;
}
