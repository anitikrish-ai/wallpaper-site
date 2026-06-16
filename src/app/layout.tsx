import type { Metadata } from 'next'
import { Inter } from 'next/font/google'
import './globals.css'
import Navbar from '@/components/Navbar'

const inter = Inter({ subsets: ['latin'] })

export const metadata: Metadata = {
  title: 'AnitiKrish Wallpapers - Premium Anime Wallpapers',
  description: 'Ultra premium, high-performance anime wallpaper platform.',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <body className={inter.className}>
        <div className="bg-layer-1" />
        <div className="bg-layer-2" />
        <div className="bg-layer-3" />
        <Navbar />
        <main>
          {children}
        </main>
      </body>
    </html>
  )
}
