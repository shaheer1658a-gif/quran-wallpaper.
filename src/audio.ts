import { useAudioPlayer, useAudioPlayerStatus } from 'expo-audio';
import { Directory, File, Paths } from 'expo-file-system';
import { useEffect, useRef, useState } from 'react';
import { audioUrl, audioName } from './husary';

/** Returns the saved copy of a recitation, downloading it the first time. */
async function localAudio(surah: number, ayah: number): Promise<string> {
  const dir = new Directory(Paths.document, 'husary');
  dir.create({ idempotent: true, intermediates: true });
  const file = new File(dir, audioName(surah, ayah));
  if (!file.exists) {
    // Download under a temporary name so an interrupted file is never played.
    const part = new File(dir, `${audioName(surah, ayah)}.part`);
    if (part.exists) part.delete();
    await File.downloadFileAsync(audioUrl(surah, ayah), part);
    await part.move(file);
  }
  return file.uri;
}

/** Plays Sheikh Mahmoud Khalil Al-Husary verse by verse to the end of the surah. */
export function useRecitation(surah: number, ayahCount: number) {
  const player = useAudioPlayer(null);
  const status = useAudioPlayerStatus(player);
  const [current, setCurrent] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);
  const request = useRef(0);

  const stop = () => {
    request.current++;
    player.pause();
    setCurrent(null);
  };

  const play = async (ayah: number) => {
    const id = ++request.current;
    setCurrent(ayah);
    setError(null);
    try {
      player.pause();
      const uri = await localAudio(surah, ayah);
      if (id !== request.current) return;
      player.replace({ uri });
      player.play();
    } catch {
      if (id !== request.current) return;
      setCurrent(null);
      setError('Could not load the audio. Check your internet connection.');
    }
  };

  useEffect(() => {
    if (!status.didJustFinish || current === null) return;
    if (current < ayahCount) play(current + 1);
    else setCurrent(null);
  }, [status.didJustFinish]);

  return { current, error, play, stop };
}
