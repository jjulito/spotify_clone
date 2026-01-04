import { Play, Pause, SkipBack, SkipForward, Volume2, VolumeX, Heart } from 'lucide-react';
import { usePlayer } from '../../contexts/PlayerContext';
import { useState, useRef, useEffect } from 'react';

const Player = () => {
  const { state, dispatch, seek, playNext, playPrevious, toggleLike, likedSongs } = usePlayer();
  const [isMuted, setIsMuted] = useState(false);
  const progressBarRef = useRef<HTMLDivElement>(null);



  const togglePlay = () => {
    if (!state.currentSong) return;
    dispatch({ type: 'TOGGLE_PLAY' });
  };

  const handleVolumeChange = (volume: number) => {
    dispatch({ type: 'SET_VOLUME', payload: volume });
    if (volume === 0) {
      setIsMuted(true);
    } else {
      setIsMuted(false);
    }
  };

  const toggleMute = () => {
    if (isMuted) {
      dispatch({ type: 'SET_VOLUME', payload: 50 });
      setIsMuted(false);
    } else {
      dispatch({ type: 'SET_VOLUME', payload: 0 });
      setIsMuted(true);
    }
  };

  const handleProgressClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!progressBarRef.current || !state.duration) return;

    const rect = progressBarRef.current.getBoundingClientRect();
    const percent = (e.clientX - rect.left) / rect.width;
    const newTime = percent * state.duration;

    seek(newTime);
  };

  const handleLike = () => {
    if (state.currentSong) {
      toggleLike(state.currentSong);
    }
  };

  const isCurrentSongLiked = state.currentSong
    ? likedSongs.some(song => song.id === state.currentSong?.id)
    : false;

  const formatTime = (time: number) => {
    if (isNaN(time)) return '0:00';

    const minutes = Math.floor(time / 60);
    const seconds = Math.floor(time % 60);
    return `${minutes}:${seconds.toString().padStart(2, '0')}`;
  };

  const handleVolumeWheel = (e: React.WheelEvent) => {
    e.preventDefault();

    // Determine wheel direction
    const delta = e.deltaY > 0 ? -5 : 5;

    // Calculate new volume
    let newVolume = state.volume + delta;

    // Ensure it is in 0-100 range
    newVolume = Math.max(0, Math.min(100, newVolume));

    // Update volume
    handleVolumeChange(newVolume);

    // If volume reaches 0, activate mute
    if (newVolume === 0) {
      setIsMuted(true);
    } else if (isMuted && newVolume > 0) {
      setIsMuted(false);
    }
  };

  return (
    <div className="player">
      {/* Song information */}
      <div className="song-info">
        {state.currentSong ? (
          <>
            <img src={state.currentSong.coverUrl} alt="Cover" />
            <div className="song-details">
              <div className="song-title">{state.currentSong.title}</div>
              <div className="song-artist">{state.currentSong.artist}</div>
            </div>
            <button
              onClick={handleLike}
              className={`like-btn ${isCurrentSongLiked ? 'liked' : ''}`}
            >
              <Heart size={16} fill={isCurrentSongLiked ? '#1db954' : 'none'} />
            </button>
          </>
        ) : (
          <div className="no-song">
            <div className="song-title">Select a song</div>
            <div className="song-artist">Click to play</div>
          </div>
        )}
      </div>

      {/* Playback controls */}
      <div className="player-center">
        <div className="player-controls">
          <button onClick={playPrevious} disabled={!state.currentSong}>
            <SkipBack size={20} />
          </button>
          <button
            onClick={togglePlay}
            disabled={!state.currentSong}
            className="play-pause-btn"
          >
            {state.isPlaying ? <Pause size={20} /> : <Play size={20} />}
          </button>
          <button onClick={playNext} disabled={!state.currentSong}>
            <SkipForward size={20} />
          </button>
        </div>

        {/* Progress bar */}
        <div className="progress-container">
          <span className="time-current">
            {formatTime(state.currentTime)}
          </span>
          <div
            ref={progressBarRef}
            className="progress-bar"
            onClick={handleProgressClick}
          >
            <div
              className="progress-fill"
              style={{ width: `${state.progress}%` }}
            ></div>
          </div>
          <span className="time-total">
            {formatTime(state.duration)}
          </span>
        </div>
      </div>

      {/* Volume control */}
      <div className="volume-control">
        <button
          onClick={toggleMute}
          className="volume-btn"
          onWheel={handleVolumeWheel}
          title="Click to mute or use mouse wheel to adjust volume"
        >
          {isMuted || state.volume === 0 ? <VolumeX size={20} /> : <Volume2 size={20} />}
        </button>
        <div
          className="volume-slider-container"
          onWheel={handleVolumeWheel}
        >
          <input
            type="range"
            min="0"
            max="100"
            value={state.volume}
            onChange={(e) => handleVolumeChange(parseInt(e.target.value))}
            className="volume-slider"
          />
        </div>
      </div>
    </div>
  );
};

export default Player;