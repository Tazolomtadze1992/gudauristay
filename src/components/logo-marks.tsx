/**
 * The three mountain marks from the Figma file ("Dogshiting portfolio", frame 58:103), as inline
 * SVG so they stay sharp at any size. `back` is the dark peak, `front` the light one.
 */

export const logoVariants = ["1", "2", "3"] as const;
export type LogoVariant = (typeof logoVariants)[number];

type MarkProps = { back: string; front: string; className?: string };

function Mark1({ back, front, className }: MarkProps) {
  return (
    <svg viewBox="0 0 200 95" className={className} aria-hidden="true">
      <path fill={back} d="M75.7507 0C92.301 18.6346 107.383 38.4424 123.658 57.0454C118.146 62.239 86.559 92.3265 82.8457 94.3993C56.6768 95.2455 26.4817 94.5141 0 94.5126C6.7095 85.178 16.8345 73.1594 24.1485 64.0334L75.7507 0Z" />
      <path fill={front} d="M147.006 35.2393C161.571 48.8663 185.848 78.4401 200.001 94.3619C162.861 94.7235 119.758 95.4264 82.8457 94.3994C86.559 92.3267 118.146 62.2391 123.658 57.0456C130.408 50.7103 140.158 41.0329 147.006 35.2393Z" />
    </svg>
  );
}

function Mark2({ back, front, className }: MarkProps) {
  return (
    <svg viewBox="0 0 214 83" className={className} aria-hidden="true">
      <path fill={back} d="M78.6157 0L130.394 54.3582C137.151 61.44 150.306 74.4932 155.976 81.7625C105.524 82.8952 50.8845 81.8 0 81.905L78.6157 0Z" />
      <path fill={front} d="M159.022 27.6816C177.337 44.4332 195.495 64.2906 213.292 81.7249C195.015 81.8674 174.15 82.2574 155.977 81.7623C150.307 74.493 137.152 61.4398 130.395 54.3581C139.86 45.3859 149.407 36.4963 159.022 27.6816Z" />
    </svg>
  );
}

function Mark3({ back, front, className }: MarkProps) {
  return (
    <svg viewBox="0 0 204 88" className={className} aria-hidden="true">
      <path fill={front} d="M72.0668 0C84.0398 12.3728 103.55 35.4582 115.12 48.9247C124.87 61.4925 137.465 74.9906 147.871 87.4781C100.154 88.5471 48.0803 87.5629 0 87.4534C17.3715 64.6545 36.5895 42.8024 54.5385 20.4357C60.0255 13.5971 66.0975 6.39531 72.0668 0Z" />
      <path fill={back} d="M115.119 48.9247C119.737 43.9802 137.135 23.3824 141.712 21.543C148.369 23.2639 195.331 78.2155 203.475 87.4578L147.87 87.4781C137.465 74.9905 124.869 61.4925 115.119 48.9247Z" />
    </svg>
  );
}

const marks = { "1": Mark1, "2": Mark2, "3": Mark3 } satisfies Record<LogoVariant, unknown>;

/** Brand blues from the Figma file. On dark backgrounds the dark peak turns white. */
export function LogoMark({ variant, light = false, className }: { variant: LogoVariant; light?: boolean; className?: string }) {
  const M = marks[variant];
  return <M back={light ? "#ffffff" : "#035E82"} front="#05A8E9" className={className} />;
}
