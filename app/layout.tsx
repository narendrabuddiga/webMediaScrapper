import type { Metadata } from 'next'
import { Inter } from 'next/font/google'
import './globals.css'
import { ThemeProvider } from '@/components/theme-provider'
import { Toaster } from 'react-hot-toast'

const inter = Inter({ subsets: ['latin'] })

export const metadata: Metadata = {
  title: {
    default: 'Universal Media Downloader',
    template: '%s | Universal Media Downloader'
  },
  description: 'A powerful cross-platform media extraction tool supporting Twitter, Instagram, TikTok, and YouTube with enterprise-grade security and modern UI design.',
  keywords: ['media downloader', 'video downloader', 'social media', 'twitter', 'instagram', 'tiktok', 'youtube', 'react', 'next.js'],
  authors: [{ name: 'Your Name' }],
  creator: 'Your Name',
  openGraph: {
    type: 'website',
    locale: 'en_US',
    url: 'https://web-media-scrapper.vercel.app',
    title: 'Universal Media Downloader',
    description: 'Extract media from any social platform with our powerful tool.',
    siteName: 'Universal Media Downloader',
    images: [
      {
        url: '/og-image.png',
        width: 1200,
        height: 630,
        alt: 'Universal Media Downloader',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Universal Media Downloader',
    description: 'Extract media from any social platform with our powerful tool.',
    images: ['/og-image.png'],
    creator: '@yourhandle',
  },
  robots: {
    index: true,
    follow: true,
  },
  manifest: '/manifest.json',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <link rel="icon" href="/favicon.ico" />
        <link rel="apple-touch-icon" href="/apple-touch-icon.png" />
      </head>
      <body className={inter.className}>
        <ThemeProvider
          attribute="class"
          defaultTheme="dark"
          enableSystem
          disableTransitionOnChange
        >
          {children}
          <Toaster
            position="bottom-center"
            toastOptions={{
              className: 'glass border border-white/20 text-foreground',
              duration: 4000,
            }}
          />
        </ThemeProvider>
      </body>
    </html>
  )
}