// Per-verse files of Sheikh Al-Husary from everyayah.com, named SSSAAA.mp3.
export const audioName = (surah: number, ayah: number) =>
  `${String(surah).padStart(3, '0')}${String(ayah).padStart(3, '0')}.mp3`;

export const audioUrl = (surah: number, ayah: number) =>
  `https://everyayah.com/data/Husary_128kbps/${audioName(surah, ayah)}`;
