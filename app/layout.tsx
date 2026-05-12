import type { Metadata } from 'next'
import { Inter } from 'next/font/google'
import './globals.css'
import { Providers } from '@/components/shared/Providers'

const inter = Inter({
  variable: '--font-sans',
  subsets: ['latin'],
  weight: ['300', '400', '500', '600', '700'],
})

export const metadata: Metadata = {
  title: {
    template: '%s | TrackHub',
    default: 'TrackHub — Music Collaboration Platform',
  },
  description:
    'A secure GitHub-like collaboration platform for music production workflows. Version control, collaboration, and review tools for musicians and producers.',
  keywords: ['music production', 'collaboration', 'version control', 'audio', 'producer'],
  openGraph: {
    type: 'website',
    siteName: 'TrackHub',
    title: 'TrackHub — Music Collaboration Platform',
    description: 'Secure version control and collaboration for music production.',
  },
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="en" className={`${inter.variable} h-full dark`}>
      <body className="min-h-full flex flex-col antialiased">
        <Providers>{children}</Providers>
      </body>
    </html>
  )
}
