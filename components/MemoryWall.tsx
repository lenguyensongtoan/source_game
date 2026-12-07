import React from 'react';

/**
 * MemoryWall renders a grid of images representing memorable moments from
 * the year. It uses Next.js's Image component for improved performance and
 * automatically handles responsive sizing. Each image is wrapped in a
 * container for consistent styling.
 */
const MemoryWall: React.FC = () => {
  return (
    <section id="memory" className="section">
      <h2>Memory Wall</h2>
      <div style={{ padding: '56.25% 0 0 0', position: 'relative' }}>
        <iframe
          src="https://player.vimeo.com/video/1160098958?badge=0&autopause=0&player_id=0&app_id=58479"
          style={{ position: 'absolute', top: 0, left: 0, width: '100%', height: '100%' }}
          frameBorder="0"
          allow="autoplay; fullscreen; picture-in-picture; clipboard-write; encrypted-media; web-share"
          referrerPolicy="strict-origin-when-cross-origin"
          title="YEP-DEAI-2026"
          loading="lazy"
          allowFullScreen
        />
      </div>
    </section>
  );
};

export default MemoryWall;
