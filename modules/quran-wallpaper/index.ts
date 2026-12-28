import { requireNativeModule } from 'expo';

export type Surah = { number: number; name: string; arabicName: string; meaning: string; ayahCount: number };
export type Ayah = { ayah: number; arabic: string; english: string };
export type Dua = { arabic: string; english: string; reference: string };
export type Settings = {
  background: string;
  position: 'top' | 'center' | 'bottom';
  textScale: number;
  showTranslation: boolean;
  shuffle: boolean;
  homeContent: 'plain' | 'verse' | 'dua';
  lockContent: 'off' | 'plain' | 'verse' | 'dua';
  exact: boolean;
};
export type Status = {
  enabled: boolean;
  nextAt: number;
  error: string | null;
  history: string;
  canExact: boolean;
  reference: string;
  dua: Dua;
};

type QuranWallpaper = {
  getSurahs(): Promise<Surah[]>;
  getSurah(number: number): Promise<Ayah[]>;
  getDuas(): Promise<Dua[]>;
  getSettings(): Promise<Settings>;
  setSettings(values: Partial<Settings>): Promise<void>;
  getStatus(): Promise<Status>;
  enable(): Promise<void>;
  disable(): Promise<void>;
  sync(): Promise<void>;
  renderPreview(screen: 'home' | 'lock'): Promise<string>;
  openExactAlarmSettings(): Promise<void>;
  openBatterySettings(): Promise<void>;
};

export default requireNativeModule<QuranWallpaper>('QuranWallpaper');
