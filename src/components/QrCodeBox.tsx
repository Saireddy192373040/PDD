import React, { useEffect, useRef } from 'react';
import QRCode from 'qrcode';

interface QrCodeBoxProps {
  value: string;
  size?: number;
  darkColor?: string;
}

export const QrCodeBox: React.FC<QrCodeBoxProps> = ({
  value,
  size = 110,
  darkColor = '#312e81',
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    if (!canvasRef.current) return;
    QRCode.toCanvas(
      canvasRef.current,
      value || 'https://farm2fork.gov.in',
      {
        width: size,
        margin: 1,
        color: { dark: darkColor, light: '#ffffff' },
      },
      () => {}
    );
  }, [value, size, darkColor]);

  return (
    <div className="inline-flex items-center justify-center rounded-xl bg-white p-2 shadow-sm">
      <canvas ref={canvasRef} />
    </div>
  );
};
