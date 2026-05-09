import React, { useRef, useState, useEffect } from "react";

import axios from "axios";

import {
  FiPlay,
  FiPause,
  FiSkipBack,
  FiSkipForward,
  FiVolume2,
} from "react-icons/fi";

export default function Player({ songs }) {
  const audioRef = useRef(null);

  const [currentSong, setCurrentSong] = useState(null);

  const [currentIndex, setCurrentIndex] = useState(0);

  const [isPlaying, setIsPlaying] = useState(false);

  const [currentTime, setCurrentTime] = useState(0);

  const [duration, setDuration] = useState(0);

  const [volume, setVolume] = useState(1);

  const api = import.meta.env.VITE_API_URL || "http://localhost:8000";

  async function playSong(song, index) {
    try {
      const res = await axios.get(`${api}/stream/${song.id}`);

      console.log(res.data);

      const streamUrl = res.data.stream_url;

      if (!streamUrl) {
        alert("No stream URL found");
        return;
      }

      audioRef.current.src = streamUrl;

      await audioRef.current.play();

      setCurrentSong(song);

      setCurrentIndex(index);

      setIsPlaying(true);
    } catch (err) {
      console.error(err);

      alert("Playback failed");
    }
  }

  async function togglePlay() {
    if (!audioRef.current) return;

    try {
      if (isPlaying) {
        audioRef.current.pause();

        setIsPlaying(false);
      } else {
        await audioRef.current.play();

        setIsPlaying(true);
      }
    } catch (err) {
      console.error(err);
    }
  }

  async function playNext() {
    if (songs.length === 0) return;

    const nextIndex = currentIndex + 1 >= songs.length ? 0 : currentIndex + 1;

    playSong(songs[nextIndex], nextIndex);
  }

  async function playPrevious() {
    if (songs.length === 0) return;

    const prevIndex =
      currentIndex - 1 < 0 ? songs.length - 1 : currentIndex - 1;

    playSong(songs[prevIndex], prevIndex);
  }

  useEffect(() => {
    const audio = audioRef.current;

    if (!audio) return;

    const updateTime = () => {
      setCurrentTime(audio.currentTime);

      setDuration(audio.duration || 0);
    };

    const onEnded = () => {
      playNext();
    };

    audio.addEventListener("timeupdate", updateTime);

    audio.addEventListener("loadedmetadata", updateTime);

    audio.addEventListener("ended", onEnded);

    return () => {
      audio.removeEventListener("timeupdate", updateTime);

      audio.removeEventListener("loadedmetadata", updateTime);

      audio.removeEventListener("ended", onEnded);
    };
  }, [currentIndex, songs]);

  function handleSeek(e) {
    const value = Number(e.target.value);

    audioRef.current.currentTime = value;

    setCurrentTime(value);
  }

  function handleVolume(e) {
    const value = Number(e.target.value);

    setVolume(value);

    audioRef.current.volume = value;
  }

  function formatTime(time) {
    if (!time) return "0:00";

    const minutes = Math.floor(time / 60);

    const seconds = Math.floor(time % 60);

    return `${minutes}:${seconds.toString().padStart(2, "0")}`;
  }

  return (
    <div>
      {/* SONG LIST */}

      <div className="space-y-2 mb-32">
        {songs.map((song, index) => (
          <div
            key={song.id}
            onClick={() => playSong(song, index)}
            className={`
              flex items-center gap-4
              p-3 rounded-lg
              cursor-pointer
              transition-all
              hover:bg-gray-800
              ${currentSong?.id === song.id ? "bg-gray-800" : ""}
            `}
          >
            <img
              src={song.thumbnail}
              alt={song.title}
              className="w-16 h-16 rounded"
            />

            <div className="flex-1">
              <div className="font-medium">{song.title}</div>
            </div>

            {currentSong?.id === song.id && isPlaying && (
              <div className="text-green-500">Playing</div>
            )}
          </div>
        ))}
      </div>

      {/* PLAYER */}

      <div
        className="
          fixed bottom-0 left-0 right-0
          bg-gray-900 border-t border-gray-800
          p-4
        "
      >
        <div className="max-w-5xl mx-auto">
          {currentSong && (
            <div className="flex items-center gap-4 mb-3">
              <img
                src={currentSong.thumbnail}
                alt={currentSong.title}
                className="w-14 h-14 rounded"
              />

              <div className="flex-1">
                <div className="font-semibold">{currentSong.title}</div>
              </div>
            </div>
          )}

          {/* SEEK */}

          <div className="flex items-center gap-3 mb-4">
            <span className="text-sm text-gray-400">
              {formatTime(currentTime)}
            </span>

            <input
              type="range"
              min={0}
              max={duration || 0}
              value={currentTime}
              onChange={handleSeek}
              className="flex-1"
            />

            <span className="text-sm text-gray-400">
              {formatTime(duration)}
            </span>
          </div>

          {/* CONTROLS */}

          <div className="flex items-center justify-center gap-6">
            <button onClick={playPrevious} className="text-2xl">
              <FiSkipBack />
            </button>

            <button
              onClick={togglePlay}
              className="
                bg-white text-black
                p-4 rounded-full text-2xl
              "
            >
              {isPlaying ? <FiPause /> : <FiPlay />}
            </button>

            <button onClick={playNext} className="text-2xl">
              <FiSkipForward />
            </button>

            {/* VOLUME */}

            <div className="flex items-center gap-2 ml-6">
              <FiVolume2 />

              <input
                type="range"
                min={0}
                max={1}
                step={0.01}
                value={volume}
                onChange={handleVolume}
              />
            </div>
          </div>
        </div>
      </div>

      <audio ref={audioRef} />
      {/* <audio ref={audioRef} controls autoPlay /> */}
    </div>
  );
}
