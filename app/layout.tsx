import type { Metadata } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: 'Honey & Hive — Proposals',
  description: 'Artisan bee products proposal platform',
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        {/* WCAG 2.4.1 — Skip navigation */}
        <a href="#main-content" className="skip-link">
          Skip to main content
        </a>
        <main id="main-content">
          {children}
        </main>
      </body>
    </html>
  )
}
