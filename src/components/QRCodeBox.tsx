import React from 'react';

interface QRCodeBoxProps {
  value: string;
  size?: number;
}

export const QRCodeBox: React.FC<QRCodeBoxProps> = ({ value, size = 96 }) => {
  const grid = 21;
  let hash = 2166136261;
  for (let i = 0; i < value.length; i++) {
    hash ^= value.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }

  const isFinder = (r: number, c: number) => {
    const inTopLeft = r < 7 && c < 7;
    const inTopRight = r < 7 && c >= grid - 7;
    const inBottomLeft = r >= grid - 7 && c < 7;
    if (!inTopLeft && !inTopRight && !inBottomLeft) return null;

    const lr = r >= grid - 7 ? r - (grid - 7) : r;
    const lc = c >= grid - 7 ? c - (grid - 7) : c;
    if (lr === 0 || lr === 6 || lc === 0 || lc === 6) return true;
    if (lr >= 2 && lr <= 4 && lc >= 2 && lc <= 4) return true;
    return false;
  };

  const cells: Array<{ r: number; c: number }> = [];
  for (let r = 0; r < grid; r++) {
    for (let c = 0; c < grid; c++) {
      const finder = isFinder(r, c);
      if (finder === true) {
        cells.push({ r, c });
      } else if (finder === null) {
        const bit = ((hash >>> ((r * 7 + c * 13) % 24)) ^ (r * 31 + c * 17 + value.length)) & 1;
        if (bit === 1) {
          cells.push({ r, c });
        }
      }
    }
  }

  return (
    <svg
      width={size}
      height={size}
      viewBox={`0 0 ${grid + 2} ${grid + 2}`}
      className="rounded-lg bg-white p-1 ring-1 ring-slate-200"
      aria-label={`QR Code for ${value}`}
    >
      <rect x={0} y={0} width={grid + 2} height={grid + 2} fill="#ffffff" />
      {cells.map((cell, idx) => (
        <rect key={idx} x={cell.c + 1} y={cell.r + 1} width={1} height={1} fill="#0f172a" />
      ))}
    </svg>
  );
};
