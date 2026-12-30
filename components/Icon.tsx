const paths = {
  bingo: 'M3 3h18v18H3zM3 9h18M3 15h18M9 3v18M15 3v18',
  'dua-vit': 'M18 11a5 5 0 1 0-8-1L7 12l-5-2c0 7 4 10 10 10 5 0 8-4 6-9ZM19 7l3 2-4 2M15.5 7h.2M7 15q3 3 6 0',
  quiz: 'M4 17a9 9 0 1 1 4 3l-5 1zM9.5 9a2.6 2.6 0 1 1 4 2.2Q12 12 12 13M12 16h.1',
  'hat-tiep': 'M9 6a3 3 0 1 1 6 0v5a3 3 0 1 1-6 0zM5 10v1a7 7 0 1 0 14 0v-1M12 18v3M8 21h8',
  'doan-chu': 'M9 5a3 3 0 1 1 6 0 3 3 0 1 1-6 0M2 5l5 6h10l5-6M12 11v4l-5 7M12 15l5 7',
  external: 'M6 18 18 6M7 6h11v11',
  time: 'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0 M12 7v5l3 2',
  podium: 'M3 20V10h6v10H3Zm6 0V4h6v16H9Zm6 0v-7h6v7h-6Z',
  play: 'M6 4l13 8-13 8z',
  expand: 'M8 4H4v4M16 4h4v4M4 16v4h4M20 16v4h-4',
  exit: 'M4 8h4V4M20 8h-4V4M8 20v-4H4M16 20v-4h4',
};

export default function Icon({ name }: { name: keyof typeof paths }) {
  return (
    <svg
      width="20"
      height="20"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d={paths[name]} />
    </svg>
  );
}
