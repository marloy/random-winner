const paths = {
  sound: "M11 4 5.5 9H2v6h3.5l5.5 5z M15 9a4 4 0 0 1 0 6 M18 5a9 9 0 0 1 0 14",
  muted: "M11 4 5.5 9H2v6h3.5l5.5 5z M16 9l6 6m0-6-6 6",
  expand: "M4 10V4h6m4 0h6v6m0 4v6h-6m-4 0H4v-6",
  collapse: "M10 4v6H4m16 0h-6V4m0 16v-6h6M4 14h6v6",
  arrow: "M3 12h17M13 5l7 7-7 7",
  rotate: "M20 6v5h-5m4.7-.5a8 8 0 1 0-1.6 6.9",
  edit: "m4 16 12-12a2.8 2.8 0 0 1 4 4L8 20l-5 1z M14 6l4 4",
  clear: "M5 5l14 14m0-14L5 19",
  play: "M6 4.7c0-1.2 1.2-1.8 2.2-1.2l12 7.2a1.5 1.5 0 0 1 0 2.6l-12 7.2C7.2 21.1 6 20.5 6 19.3Z",
  list: "M8 6h13M8 12h13M8 18h13M3 6h.25M3 12h.25M3 18h.25",
};

export default function Icon({ name, size = 22 }: { name: keyof typeof paths; size?: number }) {
  return (
    <svg aria-hidden="true" width={size} height={size} viewBox="0 0 24 24"
      fill={name === "play" ? "currentColor" : "none"} stroke="currentColor"
      strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d={paths[name]} />
    </svg>
  );
}
