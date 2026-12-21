import type { ReactNode } from 'react';
import type { TreatIconName } from '@/content/en/designs';

// Line-art drawings from the boilerplate; they stand in until real photos exist.
const paths: Record<TreatIconName, ReactNode> = {
  cake: (
    <>
      <path d="M14 58h68v18H14zM20 40h56v18H20z" />
      <path d="M20 48c6 5 10-5 16 0s10-5 16 0 10-5 16 0 6 0 8-2" />
      <path d="M8 76h80" />
      <path d="M48 40V26" />
      <path d="M48 18c-3 3-3 6 0 8 3-2 3-5 0-8z" />
    </>
  ),
  cookie: (
    <>
      <circle cx="48" cy="48" r="32" />
      <circle cx="37" cy="38" r="3.5" />
      <circle cx="58" cy="34" r="3" />
      <circle cx="56" cy="56" r="3.5" />
      <circle cx="38" cy="60" r="3" />
      <circle cx="48" cy="47" r="2.5" />
    </>
  ),
  cupcake: (
    <>
      <path d="M26 50h44l-6 30H32z" />
      <path d="M36 50l2 30M48 50v30M60 50l-2 30" />
      <path d="M24 50c-4-10 6-16 12-14 0-10 10-14 16-10 6-6 18 0 14 10 8 0 10 10 4 14" />
      <circle cx="50" cy="20" r="4" />
    </>
  ),
  concha: (
    <>
      <path d="M14 58c0-18 16-30 34-30s34 12 34 30c0 6-4 10-10 10H24c-6 0-10-4-10-10z" />
      <path d="M48 30v36M34 34l6 32M62 34l-6 32M24 44l10 22M72 44l-10 22M18 54h60" />
    </>
  ),
};

type TreatIconProps = { name: TreatIconName };

export function TreatIcon({ name }: TreatIconProps) {
  return (
    <svg
      viewBox="0 0 96 96"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.4"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {paths[name]}
    </svg>
  );
}
