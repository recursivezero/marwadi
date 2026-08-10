import { useEffect, useRef, useState } from "react";
//import type { Track } from "../data/tracks.local";
import MandalaCover from "./MandalaCover";

interface Track {
  id: string;
  title: string;
  titleHindi?: string;
  artist: string;
  src: string;
  cover: number;
}

interface PlayerProps {
  localTracks?: Track[];
}

function formatTime(seconds: number): string {
  if (!Number.isFinite(seconds)) return "0:00";
  const m = Math.floor(seconds / 60);
  const s = Math.floor(seconds % 60);
  return `${m}:${s.toString().padStart(2, "0")}`;
}

export default function Player({ localTracks }: PlayerProps) {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [trackIndex, setTrackIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [showPlaylist, setShowPlaylist] = useState(false);
  const [clock, setClock] = useState(() => new Date());
  const [tracks, setTracks] = useState<Track[]>(localTracks ?? []);
  const [tracksLoading, setTracksLoading] = useState(!localTracks);

  useEffect(() => {
    if (localTracks) return;
    fetch("/api/tracks")
      .then((response) => {
        if (!response.ok) {
          throw new Error(`Failed to load tracks: ${response.status}`);
        }

        return response.json();
      })
      .then((data: Track[]) => {
        setTracks(data);
      })
      .catch((error) => {
        console.error("Failed to load playlist:", error);
      })
      .finally(() => {
        setTracksLoading(false);
      });
  }, [localTracks]);

  useEffect(() => {
    const timer = setInterval(() => setClock(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;
    audio.muted = isMuted;
  }, [isMuted]);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;

    const onTimeUpdate = () => setCurrentTime(audio.currentTime);
    const onLoadedMeta = () => setDuration(audio.duration);
    const onEnded = () => goNext();

    audio.addEventListener("timeupdate", onTimeUpdate);
    audio.addEventListener("loadedmetadata", onLoadedMeta);
    audio.addEventListener("ended", onEnded);
    return () => {
      audio.removeEventListener("timeupdate", onTimeUpdate);
      audio.removeEventListener("loadedmetadata", onLoadedMeta);
      audio.removeEventListener("ended", onEnded);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [trackIndex, tracks.length]);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;
    if (isPlaying) {
      audio.play().catch(() => setIsPlaying(false));
    } else {
      audio.pause();
    }
  }, [isPlaying, trackIndex]);

  if (tracksLoading) {
    return <div>Loading playlist...</div>;
  }

  if (tracks.length === 0) {
    return (
      <div className="player">
        <header className="eyebrow">
          <span className="eyebrow__mark">ॐ</span>
          <span>मारवाड़ी सफर · Marwadi Safar</span>
        </header>
        <div className="transport">
          <p>No audio tracks found in /audio.</p>
        </div>
      </div>
    );
  }

  const track = tracks[trackIndex];

  function togglePlay() {
    setIsPlaying((p) => !p);
  }

  function goNext() {
    setTrackIndex((i) => (i + 1) % tracks.length);
    setIsPlaying(true);
  }

  function goPrev() {
    setTrackIndex((i) => (i - 1 + tracks.length) % tracks.length);
    setIsPlaying(true);
  }

  function playTrack(index: number) {
    setTrackIndex(index);
    setIsPlaying(true);
    setShowPlaylist(false);
  }

  function onSeek(e: React.ChangeEvent<HTMLInputElement>) {
    const audio = audioRef.current;
    if (!audio) return;
    const value = Number(e.target.value);
    audio.currentTime = value;
    setCurrentTime(value);
  }

  const progressPct = duration ? (currentTime / duration) * 100 : 0;

  const toggleMute = () => setIsMuted((m) => !m);

  return (
    <div className="player">
      <audio ref={audioRef} src={track.src} preload="metadata" />

      <div className="player__topbar">
        <span className="player__time">{clock.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}</span>
        <button
          type="button"
          className="mute-button"
          onClick={toggleMute}
          aria-label={isMuted ? "Unmute audio" : "Mute audio"}
        >
          {isMuted ? (
            <svg viewBox="0 0 24 24" fill="currentColor">
              <path d="M16.5 12c0-1.27-.38-2.45-1.03-3.44l1.46-1.46A8.97 8.97 0 0 1 19.5 12c0 2.24-.82 4.3-2.17 5.88l-1.46-1.46A5.976 5.976 0 0 0 16.5 12zm-1.27-5.71L4.41 16.1 5.82 17.5 9 14.32V9h2l4-4v8.17l4.07 4.07c.2-.64.31-1.32.31-2.02 0-3.31-2.69-6-6-6h-1.77z" />
              <path d="M3 5.27 4.28 6.55 7.73 10H9v4.73l5 5 1.27-1.27L5.27 3 3 5.27z" />
            </svg>
          ) : (
            <svg viewBox="0 0 24 24" fill="currentColor">
              <path d="M5 9v6h4l5 5V4L9 9H5z" />
              <path d="M15.5 12c0-1.77-.77-3.37-2-4.47v8.94c1.23-1.1 2-2.7 2-4.47z" />
            </svg>
          )}
        </button>
      </div>

      <header className="eyebrow">
        <span className="eyebrow__mark">ॐ</span>
        <span>मारवाड़ी सफर · Marwadi Safar</span>
      </header>

      <div className="stage">
        <div className="disc-wrap">
          <MandalaCover variant={typeof track.cover === "number" ? track.cover : 1} spinning={isPlaying} />
        </div>

        <div className="meta">
          {track.titleHindi && <p className="meta__hindi">{track.titleHindi}</p>}
          <h1 className="meta__title">{track.title}</h1>
          <p className="meta__artist">{track.artist}</p>
        </div>
      </div>

      <div className="transport">
        <div className="progress">
          <span className="progress__time">{formatTime(currentTime)}</span>
          <input
            className="progress__bar"
            type="range"
            min={0}
            max={duration || 0}
            step={0.1}
            value={currentTime}
            onChange={onSeek}
            style={{ ["--pct" as string]: `${progressPct}%` }}
            aria-label="Seek"
          />
          <span className="progress__time">{formatTime(duration)}</span>
        </div>

        <div className="controls">
          <button className="ctrl ctrl--secondary" onClick={goPrev} aria-label="Previous track">
            <svg viewBox="0 0 24 24" fill="currentColor">
              <path d="M6 6h2v12H6zm3.5 6 9-6v12z" />
            </svg>
          </button>

          <button className="ctrl ctrl--main" onClick={togglePlay} aria-label={isPlaying ? "Pause" : "Play"}>
            {isPlaying ? (
              <svg viewBox="0 0 24 24" fill="currentColor">
                <path d="M7 5h4v14H7zm6 0h4v14h-4z" />
              </svg>
            ) : (
              <svg viewBox="0 0 24 24" fill="currentColor">
                <path d="M8 5v14l11-7z" />
              </svg>
            )}
          </button>

          <button className="ctrl ctrl--secondary" onClick={goNext} aria-label="Next track">
            <svg viewBox="0 0 24 24" fill="currentColor">
              <path d="M16 6h2v12h-2zM5.5 6l9 6-9 6z" />
            </svg>
          </button>
        </div>

        <button className="playlist-toggle" onClick={() => setShowPlaylist(true)}>
          <svg viewBox="0 0 24 24" fill="currentColor" width="18" height="18">
            <path d="M4 6h16v2H4zm0 5h16v2H4zm0 5h10v2H4z" />
          </svg>
          Playlist
        </button>
      </div>

      <div className={`playlist-panel ${showPlaylist ? "playlist-panel--open" : ""}`}>
        <div className="playlist-panel__header">
          <h2>Playlist</h2>
          <button className="playlist-panel__close" onClick={() => setShowPlaylist(false)} aria-label="Close playlist">
            <svg viewBox="0 0 24 24" fill="currentColor" width="20" height="20">
              <path d="M18.3 5.71 12 12l6.3 6.29-1.41 1.42L10.59 13.4 4.3 19.7l-1.41-1.41L9.17 12 2.89 5.71 4.3 4.29l6.29 6.3 6.29-6.3z" />
            </svg>
          </button>
        </div>
        <ul className="playlist-panel__list">
          {tracks.map((t, i) => (
            <li key={t.id}>
              <button
                className={`playlist-item ${i === trackIndex ? "playlist-item--active" : ""}`}
                onClick={() => playTrack(i)}
              >
                <span className="playlist-item__swatch">
                  <MandalaCover
                    variant={typeof t.cover === "number" ? t.cover : 1}
                    spinning={i === trackIndex && isPlaying}
                  />
                </span>
                <span className="playlist-item__text">
                  <span className="playlist-item__title">{t.title}</span>
                  <span className="playlist-item__artist">{t.artist}</span>
                </span>
                {i === trackIndex && isPlaying && (
                  <span className="playlist-item__bars" aria-hidden="true">
                    <i></i>
                    <i></i>
                    <i></i>
                  </span>
                )}
              </button>
            </li>
          ))}
        </ul>
      </div>

      {showPlaylist && <div className="scrim" onClick={() => setShowPlaylist(false)} />}
    </div>
  );
}
