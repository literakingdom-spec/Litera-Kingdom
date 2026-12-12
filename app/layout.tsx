import type { Metadata, Viewport } from 'next'
import { Commissioner, Marcellus } from 'next/font/google'
import './globals.css'

// Commissioner is by the Greek type designer Kostas Bartsokas. Marcellus follows Roman
// stone inscriptions and matches the engraved look of the app icon.
const commissioner = Commissioner({ subsets: ['latin', 'greek'], variable: '--font' })
const marcellus = Marcellus({ subsets: ['latin'], weight: '400', variable: '--display' })

export const metadata: Metadata = {
  title: { default: 'Litera Kingdom', template: '%s · Litera Kingdom' },
  description: 'Teacher dashboard for Litera Kingdom, a mythological park of stories.',
  robots: { index: false },
}
export const viewport: Viewport = { themeColor: '#172b54', colorScheme: 'light' }

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return <html lang="en" className={`${commissioner.variable} ${marcellus.variable}`}><body>{children}</body></html>
}
