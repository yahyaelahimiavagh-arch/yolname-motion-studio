import type { CSSProperties, ReactNode } from 'react';

const RIM = 0.0125;
export const phoneWidth = (height: number) => (height * (1 - RIM * 2) * 1080) / 2340 + height * RIM * 2;

type Props = { height: number; children: ReactNode; style?: CSSProperties };

/** Neutral phone frame. The screen keeps the capture's exact 1080:2340 shape, so nothing is cropped. */
export const PhoneMockup = ({ height, children, style }: Props) => {
  const rim = height * RIM;
  const button = (top: number, h: number): CSSProperties => ({
    position: 'absolute', right: -height * 0.0035, top: height * top, width: height * 0.005,
    height: height * h, borderRadius: 4, background: '#2b2e33',
  });
  return (
    <div style={{ position: 'absolute', width: phoneWidth(height), height, ...style }}>
      <div style={button(0.2, 0.1)} />
      <div style={button(0.335, 0.055)} />
      <div style={{
        position: 'absolute', inset: 0, borderRadius: height * 0.052,
        background: 'linear-gradient(135deg, #4a4e55, #17191c 22%, #0c0d0f 70%, #3a3e44)',
        boxShadow: `0 ${height * 0.035}px ${height * 0.075}px rgba(29,22,13,.26), 0 ${height * 0.008}px ${height * 0.018}px rgba(29,22,13,.18)`,
      }}>
        <div style={{ position: 'absolute', inset: rim, borderRadius: height * 0.041, overflow: 'hidden', background: '#fff' }}>
          {children}
        </div>
      </div>
    </div>
  );
};
