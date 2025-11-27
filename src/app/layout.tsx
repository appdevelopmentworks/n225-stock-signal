import type { Metadata } from 'next'
import { Inter } from 'next/font/google'
import './globals.css'
import { ThemeProvider } from '@/components/ThemeProvider'

const inter = Inter({ subsets: ['latin'] })

export const metadata: Metadata = {
  title: '日経銘柄シグナル分析ツール',
  description: '日経銘柄にフィットしたテクニカル分析によるCALL/PUTシグナルの検出と分析',
  icons: {
    icon: '/app-icon.png',
    shortcut: '/app-icon.png',
    apple: '/app-icon.png',
  },
  openGraph: {
    title: '日経銘柄シグナル分析ツール',
    description: '日経銘柄にフィットしたテクニカル分析によるCALL/PUTシグナルの検出と分析',
    images: ['/app-icon.png'],
    type: 'website',
  },
  twitter: {
    card: 'summary',
    title: '日経銘柄シグナル分析ツール',
    description: '日経銘柄にフィットしたテクニカル分析によるCALL/PUTシグナルの検出と分析',
    images: ['/app-icon.png'],
  },
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="ja" suppressHydrationWarning>
      <body className={inter.className}>
        <ThemeProvider>
          {children}
        </ThemeProvider>
      </body>
    </html>
  )
}
