"use client";

interface VietQrMatrixSvgProps {
  orderCode: string;
  amountVnd: number;
}

/**
 * Deterministic visual VietQR pattern seeded by orderCode & amountVnd.
 * Displays crisp charcoal alignment markers and a subtle central Mochi stamp.
 */
export function VietQrMatrixSvg({
  orderCode,
  amountVnd,
}: VietQrMatrixSvgProps) {
  const seedInput = `${orderCode}:${amountVnd}`;
  let hash = 2166136261;
  for (let i = 0; i < seedInput.length; i += 1) {
    hash ^= seedInput.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }

  const size = 21;
  const cells: Array<{ x: number; y: number }> = [];

  const inFinder = (x: number, y: number) =>
    (x < 7 && y < 7) ||
    (x >= size - 7 && y < 7) ||
    (x < 7 && y >= size - 7);

  const inCenterLogo = (x: number, y: number) =>
    x >= 8 && x <= 12 && y >= 8 && y <= 12;

  for (let y = 0; y < size; y += 1) {
    for (let x = 0; x < size; x += 1) {
      if (inFinder(x, y) || inCenterLogo(x, y)) continue;
      const mixed = Math.imul(hash ^ (x * 31 + y * 97), 2654435761) >>> 0;
      if (mixed % 2 === 0) {
        cells.push({ x, y });
      }
    }
  }

  return (
    <svg
      viewBox="0 0 210 210"
      role="img"
      aria-label={`Mã VietQR cho đơn ${orderCode}`}
      className="h-44 w-44 rounded-2xl border border-[#e4ddd4] bg-white p-2.5 shadow-xs"
    >
      <rect width="210" height="210" fill="#FFFFFF" rx="8" />
      {/* 3 QR Finder Patterns */}
      {[
        { x: 0, y: 0 },
        { x: 140, y: 0 },
        { x: 0, y: 140 },
      ].map((pos, idx) => (
        <g key={idx} transform={`translate(${pos.x}, ${pos.y})`}>
          <rect width="70" height="70" rx="10" fill="#2A2529" />
          <rect x="10" y="10" width="50" height="50" rx="6" fill="#FFFFFF" />
          <rect x="20" y="20" width="30" height="30" rx="4" fill="#2A2529" />
        </g>
      ))}
      {/* Deterministic Data Modules */}
      {cells.map((cell) => (
        <rect
          key={`${cell.x}-${cell.y}`}
          x={cell.x * 10}
          y={cell.y * 10}
          width="8.5"
          height="8.5"
          rx="1.8"
          fill="#2A2529"
        />
      ))}
      {/* Center Signature Mochi Stamp */}
      <rect
        x="82"
        y="82"
        width="46"
        height="46"
        rx="12"
        fill="#FAF7F2"
        stroke="#2A2529"
        strokeWidth="3"
      />
      <circle cx="96" cy="103" r="3" fill="#2A2529" />
      <circle cx="114" cy="103" r="3" fill="#2A2529" />
      <ellipse cx="92" cy="110" rx="3.2" ry="1.8" fill="#C93B6B" />
      <ellipse cx="118" cy="110" rx="3.2" ry="1.8" fill="#C93B6B" />
    </svg>
  );
}
