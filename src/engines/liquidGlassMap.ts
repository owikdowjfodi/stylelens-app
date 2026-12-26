// Generates a physically smooth rounded-rectangle convex bezel normal map for Apple Liquid Glass.
// Interior = neutral (128, 128) -> zero wavy distortion in the center!
// Curved outer bevel rim = smooth SDF outward normal gradient -> authentic optical edge bending!

let cachedMapUrl: string | null = null;

export function getLiquidGlassBezelMap(): string {
  if (cachedMapUrl) return cachedMapUrl;
  if (typeof document === 'undefined') return '';

  const size = 128;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (!ctx) return '';

  const img = ctx.createImageData(size, size);
  const d = img.data;

  // Signed distance to a rounded box in normalized [-1, 1] coords
  const halfW = 0.92;
  const halfH = 0.92;
  const cornerR = 0.24;
  const rimWidth = 0.22; // smooth curved optical bevel width along edges

  for (let y = 0; y < size; y++) {
    const ny = (y / (size - 1)) * 2 - 1;
    for (let x = 0; x < size; x++) {
      const nx = (x / (size - 1)) * 2 - 1;

      const qx = Math.abs(nx) - (halfW - cornerR);
      const qy = Math.abs(ny) - (halfH - cornerR);
      const ox = Math.max(qx, 0);
      const oy = Math.max(qy, 0);
      const outDist = Math.hypot(ox, oy);
      const inDist = Math.min(Math.max(qx, qy), 0);
      const sdf = outDist + inDist - cornerR; // < 0 inside, 0 at edge

      let dx = 0;
      let dy = 0;

      // Only bend light smoothly in the curved bezel band near the edge (sdf in [-rimWidth, 0])
      if (sdf > -rimWidth && sdf <= 0.04) {
        // Smooth cubic ramp from 0 at inner flat plateau to 1 at curved edge
        const t = Math.max(0, Math.min(1, (sdf + rimWidth) / rimWidth));
        const bevelStrength = t * t * (3 - 2 * t); // smoothstep

        // Compute outward unit normal of rounded rectangle SDF
        let gx = 0;
        let gy = 0;
        if (outDist > 1e-5) {
          gx = (ox / outDist) * Math.sign(nx);
          gy = (oy / outDist) * Math.sign(ny);
        } else if (qx > qy) {
          gx = Math.sign(nx);
        } else {
          gy = Math.sign(ny);
        }

        dx = gx * bevelStrength;
        dy = gy * bevelStrength;
      }

      const idx = (y * size + x) * 4;
      d[idx] = Math.round(128 + dx * 124);     // R = X displacement
      d[idx + 1] = Math.round(128 + dy * 124); // G = Y displacement
      d[idx + 2] = 128;
      d[idx + 3] = 255;
    }
  }

  ctx.putImageData(img, 0, 0);
  cachedMapUrl = canvas.toDataURL('image/png');
  return cachedMapUrl;
}
