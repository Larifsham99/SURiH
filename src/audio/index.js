/**
 * Audio aplikasi. Rakaman dikesan automatik daripada folder:
 *   src/assets/audio/abc/a.mp3 … z.mp3   (mp3 / m4a / ogg / wav)
 * Butang "Dengar" hanya dipaparkan jika fail wujud.
 */
import { state } from '../ui/state.js';
import { createAudioPlayer, clipsFromFiles, clipKey } from './player.js';

const files = import.meta.glob('../assets/audio/*/*.{mp3,m4a,ogg,wav}', {
  eager: true,
  query: '?url',
  import: 'default',
});

export const audio = createAudioPlayer({
  clips: clipsFromFiles(files),
  isEnabled: () => state.settings.sound,
});

export { clipKey };
