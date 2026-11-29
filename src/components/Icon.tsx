type IconName =
  | "sonar"
  | "anchor"
  | "target"
  | "shield"
  | "shuffle"
  | "ship"
  | "help"
  | "close"
  | "spark";

const paths: Record<IconName, string> = {
  sonar: "M22 12a10 10 0 1 1-10-10v10l7-7M17 12a5 5 0 1 1-5-5M7 17h.1",
  anchor:
    "M12 7v14m-7-9H2c0 5 4 9 10 9s10-4 10-9h-3M7 11h10M15 4a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z",
  target:
    "M22 12H2M12 2v20M20 12a8 8 0 1 1-16 0 8 8 0 0 1 16 0ZM15 12a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z",
  shield: "m12 2 9 4v6c0 5-9 10-9 10S3 17 3 12V6l9-4Zm-4 10 3 3 5-6",
  shuffle:
    "M3 5h3c5 0 7 14 12 14h3m-4-4 4 4-4 4M3 19h3c2 0 4-3 5-5m2-4c1-3 3-5 5-5h3m-4-4 4 4-4 4",
  ship: "m2 14 3 7h14l3-7H2Zm4 0V7h8v7m0-4h4v4M10 7V2M3 23h18",
  help: "M9 8a3 3 0 1 1 5 2c-2 1-2 2-2 3m0 4v.1M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0Z",
  close: "m6 6 12 12M6 18 18 6",
  spark: "m12 2 2 7 8 3-8 2-2 8-2-8-8-2 8-3 2-7Z",
};

export default function Icon({
  name,
  size = 20,
}: {
  name: IconName;
  size?: number;
}) {
  return (
    <svg
      width={size}
      height={size}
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
