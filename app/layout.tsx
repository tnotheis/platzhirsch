import './globals.css';

import type { ReactNode } from 'react';

export const metadata = { title: 'Schreibtisch buchen' };

export default function Layout({ children }: { children: ReactNode }) {
  return <html lang="de"><body>{children}</body></html>;
}
