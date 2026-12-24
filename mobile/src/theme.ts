import { Platform } from 'react-native';
/** Design tokens, matching DESIGN.md and the web app. */
export const C = {
  bg: '#FAF9F6', surface: '#FFFFFF', surface2: '#F4F2EE', line: '#E9E6E0', line2: '#D8D4CC',
  ink: '#242321', ink2: '#55524D', ink3: '#77736C', ink4: '#827D73',
  primary: '#5147B8', primaryInk: '#FFFFFF', primarySoft: '#EFEDFA',
  ok: '#28765E', okSoft: '#E8F3EE', bad: '#B44A43', badSoft: '#F9ECEA', warn: '#94611B', warnSoft: '#F8F0E2',
  hl: '#E8E4FB',
};

export const TRACK_COLOR: Record<string, { c: string; ink: string; soft: string }> = {
  dsa: { c: '#378ADD', ink: '#185FA5', soft: '#E6F1FB' },
  java: { c: '#D85A30', ink: '#993C1D', soft: '#FAECE7' },
  ai: { c: '#7F77DD', ink: '#534AB7', soft: '#EEEDFE' },
  sd: { c: '#1D9E75', ink: '#0F6E56', soft: '#E1F5EE' },
  build: { c: '#7F77DD', ink: '#534AB7', soft: '#EEEDFE' },
  speak: { c: '#EF9F27', ink: '#854F0B', soft: '#FAEEDA' },
  research: { c: '#D85A30', ink: '#993C1D', soft: '#FAECE7' },
  review: { c: '#888780', ink: '#5F5E5A', soft: '#F1EFE8' },
  read: { c: '#888780', ink: '#5F5E5A', soft: '#F1EFE8' },
};

export const R = { card: 18, hero: 20, button: 999 };
export const S = { xs: 4, s: 8, m: 12, l: 16, xl: 20, xxl: 28 };
export const mono = Platform.select({ ios: 'Menlo', default: 'monospace' });
