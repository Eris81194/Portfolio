import * as THREE from 'three';

export function createPcbTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const size = 512;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');

  if (ctx) {
    // Deep matte solder-mask base
    ctx.fillStyle = '#181d22';
    ctx.fillRect(0, 0, size, size);

    // Subtle woven fiberglass grain
    ctx.fillStyle = 'rgba(255, 255, 255, 0.025)';
    for (let i = 0; i < size; i += 8) {
      ctx.fillRect(i, 0, 1, size);
      ctx.fillRect(0, i, size, 1);
    }

    // Copper radial traces
    ctx.strokeStyle = '#9b7b4e';
    ctx.lineWidth = 2.5;
    const cx = size / 2;
    const cy = size / 2;

    for (let i = 0; i < 16; i++) {
      const angle = (i / 16) * Math.PI * 2;
      const r1 = 56;
      const r2 = 122;
      const r3 = 188;
      const x1 = cx + Math.cos(angle) * r1;
      const y1 = cy + Math.sin(angle) * r1;
      const x2 = cx + Math.cos(angle) * r2;
      const y2 = cy + Math.sin(angle) * r2;
      const bend = angle + (i % 2 === 0 ? 0.14 : -0.14);
      const x3 = cx + Math.cos(bend) * r3;
      const y3 = cy + Math.sin(bend) * r3;

      ctx.beginPath();
      ctx.moveTo(x1, y1);
      ctx.lineTo(x2, y2);
      ctx.lineTo(x3, y3);
      ctx.stroke();

      // Terminal vias
      ctx.fillStyle = '#c8a870';
      ctx.beginPath();
      ctx.arc(x3, y3, 4.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#181d22';
      ctx.beginPath();
      ctx.arc(x3, y3, 2, 0, Math.PI * 2);
      ctx.fill();
    }

    // Concentric silkscreen guides
    ctx.strokeStyle = 'rgba(228, 232, 236, 0.35)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(cx, cy, 108, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(cx, cy, 198, 0, Math.PI * 2);
    ctx.stroke();

    // Central MCU pad silhouette
    ctx.fillStyle = '#252b33';
    ctx.fillRect(cx - 34, cy - 34, 68, 68);
    ctx.strokeStyle = '#c8a870';
    ctx.lineWidth = 1.5;
    for (let k = -24; k <= 24; k += 8) {
      ctx.beginPath();
      ctx.moveTo(cx + k, cy - 42);
      ctx.lineTo(cx + k, cy - 34);
      ctx.moveTo(cx + k, cy + 34);
      ctx.lineTo(cx + k, cy + 42);
      ctx.moveTo(cx - 42, cy + k);
      ctx.lineTo(cx - 34, cy + k);
      ctx.moveTo(cx + 34, cy + k);
      ctx.lineTo(cx + 42, cy + k);
      ctx.stroke();
    }

    // Crisp silkscreen markings
    ctx.fillStyle = 'rgba(235, 238, 242, 0.72)';
    ctx.font = '600 13px ui-monospace, SFMono-Regular, monospace';
    ctx.fillText('LUMINA OPT-REV 02', 32, 46);
    ctx.fillText('16CH · 240HZ', 32, size - 32);
    ctx.fillText('HCI LAB TAIPEI', size - 146, size - 32);
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = maxAnisotropy;
  texture.needsUpdate = true;
  return texture;
}

export function createScaleDialTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const size = 512;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');

  if (ctx) {
    ctx.clearRect(0, 0, size, size);
    const cx = size / 2;
    const cy = size / 2;

    for (let i = 0; i < 64; i++) {
      const angle = (i / 64) * Math.PI * 2;
      const major = i % 8 === 0;
      const medium = i % 4 === 0;
      const rInner = major ? 190 : medium ? 198 : 205;
      const rOuter = 220;

      ctx.strokeStyle = major ? 'rgba(25, 32, 44, 0.75)' : 'rgba(25, 32, 44, 0.35)';
      ctx.lineWidth = major ? 2.5 : 1.25;
      ctx.beginPath();
      ctx.moveTo(cx + Math.cos(angle) * rInner, cy + Math.sin(angle) * rInner);
      ctx.lineTo(cx + Math.cos(angle) * rOuter, cy + Math.sin(angle) * rOuter);
      ctx.stroke();
    }

    ctx.strokeStyle = 'rgba(29, 78, 216, 0.65)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(cx, cy, 178, -Math.PI * 0.25, Math.PI * 0.25);
    ctx.stroke();
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = maxAnisotropy;
  texture.needsUpdate = true;
  return texture;
}

export function createContactShadowTexture(): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');

  if (ctx) {
    const grad = ctx.createRadialGradient(
      size / 2,
      size / 2,
      size * 0.08,
      size / 2,
      size / 2,
      size * 0.48
    );
    grad.addColorStop(0, 'rgba(17, 19, 23, 0.36)');
    grad.addColorStop(0.55, 'rgba(17, 19, 23, 0.14)');
    grad.addColorStop(1, 'rgba(17, 19, 23, 0.0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, size, size);
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.needsUpdate = true;
  return texture;
}
