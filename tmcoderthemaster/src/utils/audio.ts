import { useGameStore } from '../store/gameStore';

class AudioManager {
  private music: HTMLAudioElement | null = null;
  private sfx: Record<string, HTMLAudioElement> = {};
  private currentMusicSrc: string | null = null;

  constructor() {
    if (typeof window !== 'undefined') {
      const createAudio = (url: string) => {
        try {
          return new Audio(url);
        } catch (e) {
          console.error("Failed to create Audio:", url, e);
          return null;
        }
      };
      this.sfx = {
        correct: createAudio('https://www.soundjay.com/buttons/sounds/button-3.mp3') || new Audio(),
        levelUp: createAudio('https://www.soundjay.com/misc/sounds/bell-ringing-05.mp3') || new Audio(),
        click: createAudio('https://www.soundjay.com/buttons/sounds/button-16.mp3') || new Audio(),
        upgrade: createAudio('https://www.soundjay.com/misc/sounds/magic-chime-01.mp3') || new Audio(),
        error: createAudio('https://www.soundjay.com/buttons/sounds/button-10.mp3') || new Audio(),
      };
    }
  }

  playMusic(track: string, startTime: number = 0) {
    if (typeof window === 'undefined') return;
    const { isMuted, musicVolume } = useGameStore.getState();
    if (isMuted) return;

    if (this.currentMusicSrc !== track) {
      if (this.music) {
        this.music.pause();
        this.music.removeEventListener('ended', this.handleLoop);
      }
      try {
        this.music = new Audio(track);
        this.music.dataset.startTime = startTime.toString();
        this.currentMusicSrc = track;
        this.music.currentTime = startTime;
        
        this.music.addEventListener('ended', this.handleLoop);
      } catch (e) {
        console.error("Failed to load music:", track, e);
        return;
      }
    }

    this.music.volume = musicVolume;
    if (this.music.paused) {
      this.music.play().catch(e => console.log("Music play blocked", e));
    }
  }

  private handleLoop = () => {
    if (this.music) {
      this.music.currentTime = this.music.dataset.startTime ? parseFloat(this.music.dataset.startTime) : 0;
      this.music.play().catch(e => console.log("Loop play blocked", e));
    }
  };

  playMenuMusic() {
    const tracks = ["/audio/giorno.mp3", "/audio/jotaro.mp3"];
    
    // If already playing one of the menu tracks, don't restart unless paused
    if (this.currentMusicSrc && tracks.includes(this.currentMusicSrc)) {
      if (this.music && !this.music.paused) return;
    }

    const randomTrack = tracks[Math.floor(Math.random() * tracks.length)];
    this.playMusic(randomTrack);
  }

  playSkillTreeMusic() {
    this.playMusic("/audio/skilltree.mp3", 24);
  }

  stopMenuMusic() {
    if (this.music) {
      this.music.pause();
      this.music.removeEventListener('timeupdate', this.handleLoop);
      this.currentMusicSrc = null;
    }
  }

  updateMusicVolume(volume: number) {
    if (this.music) this.music.volume = volume;
  }

  playSfx(name: string, startTime: number = 0) {
    const { isMuted, sfxVolume } = useGameStore.getState();
    if (isMuted) return;

    let sound = this.sfx[name];
    if (!sound && (name.startsWith('/') || name.startsWith('http'))) {
      sound = new Audio(name);
    }

    if (sound) {
      sound.volume = sfxVolume;
      sound.currentTime = startTime;
      sound.play().catch(e => console.log("SFX play blocked", e));
    }
  }
}

export const audioManager = new AudioManager();
