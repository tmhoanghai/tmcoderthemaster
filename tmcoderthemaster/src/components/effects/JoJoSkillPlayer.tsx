import React, { useEffect, useRef, useState } from 'react';
import { useGameStore } from '../../store/gameStore';
import { useShallow } from 'zustand/react/shallow';
import { motion, AnimatePresence } from 'motion/react';

interface JoJoSkillPlayerProps {
  isActive: boolean;
  isCooldownActive?: boolean;
  videoId?: string;
  audioSrc?: string;
  startSeconds?: number;
  duration: number;
  onEffectStart?: () => void;
  onEffectEnd: () => void;
  overlayColor?: string;
  id: string;
  skillId?: string; // Added to identify specific skill animations
  isPersistent?: boolean;
}

export const JoJoSkillPlayer: React.FC<JoJoSkillPlayerProps> = ({ 
  isActive, 
  isCooldownActive = false,
  videoId, 
  audioSrc,
  startSeconds = 0, 
  duration, 
  onEffectStart, 
  onEffectEnd,
  overlayColor = 'rgba(255, 255, 255, 0.2)',
  id,
  skillId,
  isPersistent = false
}) => {
  const { isMuted, sfxVolume } = useGameStore(useShallow(state => ({
    isMuted: state.isMuted,
    sfxVolume: state.sfxVolume
  })));
  const playerRef = useRef<any>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const audioRef = useRef<HTMLAudioElement>(null);
  const [isReady, setIsReady] = useState(false);
  const [showEffect, setShowEffect] = useState(false);

  useEffect(() => {
    if (audioSrc) return; // Skip YouTube init if using local audio
    if (!videoId) return; // Skip if no videoId provided

    const initPlayer = () => {
      if (!window.YT || !window.YT.Player || !containerRef.current || playerRef.current) return;
      
      try {
        playerRef.current = new window.YT.Player(id, {
          height: '0',
          width: '0',
          videoId: videoId,
          playerVars: {
            autoplay: 0,
            controls: 0,
            disablekb: 1,
            fs: 0,
            modestbranding: 1,
            rel: 0,
            showinfo: 0,
            mute: 0,
            start: startSeconds,
            loop: 0,
            origin: window.location.origin
          },
          events: {
            onReady: (event: any) => {
              event.target.setVolume(isMuted ? 0 : sfxVolume * 100);
              setIsReady(true);
            },
            onError: (e: any) => {
              console.error("YouTube Player Error:", e.data);
            }
          }
        });
      } catch (err) {
        console.error("Failed to initialize YouTube player:", err);
      }
    };

    if (!window.YT || !window.YT.Player) {
      if (!document.getElementById('youtube-api-script')) {
        const tag = document.createElement('script');
        tag.id = 'youtube-api-script';
        tag.src = "https://www.youtube.com/iframe_api";
        const firstScriptTag = document.getElementsByTagName('script')[0];
        firstScriptTag.parentNode?.insertBefore(tag, firstScriptTag);
      }

      const checkAPI = setInterval(() => {
        if (window.YT && window.YT.Player) {
          clearInterval(checkAPI);
          initPlayer();
        }
      }, 100);

      return () => clearInterval(checkAPI);
    } else {
      initPlayer();
    }

    const handleFirstInteraction = () => {
      if (playerRef.current && playerRef.current.playVideo) {
        try {
          playerRef.current.mute();
          playerRef.current.playVideo();
          setTimeout(() => {
            if (playerRef.current && playerRef.current.pauseVideo) {
              playerRef.current.pauseVideo();
              playerRef.current.unMute();
              playerRef.current.setVolume(isMuted ? 0 : sfxVolume * 100);
            }
          }, 100);
        } catch (e) {}
        document.removeEventListener('click', handleFirstInteraction);
      }
    };
    document.addEventListener('click', handleFirstInteraction);

    return () => {
      document.removeEventListener('click', handleFirstInteraction);
      if (playerRef.current) {
        try {
          playerRef.current.destroy();
        } catch (e) {}
        playerRef.current = null;
      }
    };
  }, [id, videoId, audioSrc, startSeconds, isMuted, sfxVolume]);

  useEffect(() => {
    if (audioSrc && audioRef.current) {
      audioRef.current.volume = isMuted ? 0 : sfxVolume;
    } else if (playerRef.current && playerRef.current.setVolume) {
      playerRef.current.setVolume(isMuted ? 0 : sfxVolume * 100);
    }
  }, [isMuted, sfxVolume, audioSrc]);

  useEffect(() => {
    if (isActive || isCooldownActive) {
      setShowEffect(true);
      
      if (isActive) {
        if (audioSrc && audioRef.current) {
          audioRef.current.currentTime = startSeconds;
          audioRef.current.play().catch(e => console.log("Audio play prevented:", e));
        } else if (isReady && playerRef.current && playerRef.current.playVideo) {
          playerRef.current.seekTo(startSeconds);
          playerRef.current.playVideo();
        }
        
        if (onEffectStart) {
          setTimeout(onEffectStart, 100);
        }

        const timer = setTimeout(() => {
          if (!isPersistent) {
            onEffectEnd();
            setShowEffect(false);
          }
        }, duration);

        return () => clearTimeout(timer);
      }
    } else {
      setShowEffect(false);
      if (audioSrc && audioRef.current) {
        audioRef.current.pause();
      } else if (playerRef.current && playerRef.current.pauseVideo) {
        playerRef.current.pauseVideo();
      }
    }
  }, [isActive, isCooldownActive, isReady, duration, startSeconds, onEffectStart, onEffectEnd, isPersistent, audioSrc]);
  
  // Handle first interaction for local audio autoplay policy
  useEffect(() => {
    if (!audioSrc) return;
    const handleFirstInteraction = () => {
      if (audioRef.current && isActive && !isMuted && audioRef.current.paused) {
        audioRef.current.currentTime = startSeconds;
        audioRef.current.play().catch(e => console.log("Audio play prevented:", e));
      }
      document.removeEventListener('click', handleFirstInteraction);
      document.removeEventListener('keydown', handleFirstInteraction);
    };

    document.addEventListener('click', handleFirstInteraction);
    document.addEventListener('keydown', handleFirstInteraction);

    return () => {
      document.removeEventListener('click', handleFirstInteraction);
      document.removeEventListener('keydown', handleFirstInteraction);
    };
  }, [isActive, isMuted, audioSrc, startSeconds]);
  
  // Helper to render skill-specific animations
  const renderSkillAnimation = () => {
    switch (skillId) {
      case 'eff3': // Time Erase
        return (
          <motion.div
            className="absolute inset-0 bg-red-900/20 backdrop-invert-[0.1]"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
          />
        );
      case 'eff4': // GER
        return (
          <motion.div
            className="absolute inset-0 bg-emerald-500/10"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
          />
        );
      case 'spd2': // The Hand
        return (
          <motion.div
            className="absolute inset-0 bg-purple-900/20"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
          />
        );
      case 'spd3': // Made in Heaven
        return (
          <motion.div
            className="absolute inset-0 bg-white/5"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
          />
        );
      case 'spd5': // Time Stop
        return (
          <motion.div
            className="absolute inset-0 bg-blue-900/10 backdrop-grayscale-[0.8] backdrop-invert-[0.1]"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
          />
        );
      default:
        return (
          <motion.div
            animate={{ 
              scale: [1, 1.05, 1],
              filter: ['blur(0px)', 'blur(5px)', 'blur(0px)']
            }}
            transition={{ duration: 1, repeat: 0 }}
            className="absolute inset-0 bg-white/5 mix-blend-overlay"
          />
        );
    }
  };

  return (
    <>
      <div className="hidden">
        <div id={id} ref={containerRef}></div>
      </div>
      {audioSrc ? (
        <audio 
          ref={audioRef} 
          src={audioSrc} 
          preload="auto"
          className="hidden"
        />
      ) : null}

      <AnimatePresence>
        {showEffect && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[9999] pointer-events-none"
            style={{ backgroundColor: overlayColor }}
          >
            {renderSkillAnimation()}
          </motion.div>
        )}
      </AnimatePresence>
      <style>{`
        @keyframes scanline {
          from { background-position: 0 0; }
          to { background-position: 0 100%; }
        }
        @keyframes speed {
          from { background-position: 200% 0; }
          to { background-position: -200% 0; }
        }
      `}</style>
    </>
  );
};
