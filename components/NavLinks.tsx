'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import type { NavLink } from '@/content/en/common';

type NavLinksProps = { links: readonly NavLink[] };

/** Client-only so it can mark the current route with aria-current. */
export function NavLinks({ links }: NavLinksProps) {
  const pathname = usePathname();
  return links.map(({ href, label }) => {
    const current = href === '/' ? pathname === '/' : pathname === href || pathname.startsWith(`${href}/`);
    return (
      <Link key={href} href={href} aria-current={current ? 'page' : undefined}>
        {label}
      </Link>
    );
  });
}
