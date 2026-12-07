import React from 'react';

/**
 * MusicPlayer embeds a SoundCloud player to provide background music for the event.
 * The embed code includes both the player iframe and a caption with links to the
 * artist and playlist. Autoplay is enabled so the music starts automatically.
 */
const MusicPlayer: React.FC = () => {
  return (
    // Hide the SoundCloud player behind the background. We keep the iframe in the
    // DOM with zero dimensions so that audio continues to play, but the UI
    // remains invisible to the user.
    <div
      className="music-player"
      style={{
        // position: 'fixed',
        // top: 0,
        // left: 0,
        width: '60px',
        height: '60px',
        // overflow: 'hidden',
        opacity: 0.1,
        // pointerEvents: 'none'
      }}
    >
      <iframe width="100%" height="60" allow="autoplay" 
      src="https://w.soundcloud.com/player/?url=https%3A//api.soundcloud.com/tracks/soundcloud%253Atracks%253A2249533676&color=%23ff5500&auto_play=true&hide_related=false&show_comments=true&show_user=true&show_reposts=false&show_teaser=true&visual=true"></iframe>
    </div>
  );
};

export default MusicPlayer;