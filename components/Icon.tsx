const paths = {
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
