import type { Metadata } from 'next'
import { Geist, Noto_Sans_Sinhala, Noto_Sans_Tamil, Yaldevi } from 'next/font/google'
import { Suspense } from 'react'
import { Footer } from '@/components/Footer'
import { Header } from '@/components/Header'
import { SceneHostLoader } from '@/components/SceneHostLoader'
import { BASE_PATH, withBase } from '@/lib/basePath'
import { LangProvider } from '@/lib/i18n'
import { siteBase } from '@/lib/seo'
import './globals.css'

const yaldevi = Yaldevi({
  subsets: ['latin', 'sinhala'],
  variable: '--font-yaldevi',
  preload: true,
})

const geist = Geist({
  subsets: ['latin'],
  variable: '--font-geist',
  preload: true,
})

const notoSinhala = Noto_Sans_Sinhala({
  subsets: ['sinhala'],
  variable: '--font-noto-sinhala',
  preload: false,
})

const notoTamil = Noto_Sans_Tamil({
  subsets: ['tamil'],
  variable: '--font-noto-tamil',
  preload: false,
})

export const metadata: Metadata = {
  // Canonical and Open Graph URLs resolve against this (its path, e.g. the GitHub Pages sub-path, is kept); without a
  // site URL it falls back to localhost (PROMPT.md §15).
  metadataBase: new URL(siteBase()),
  title: 'Udarata: The Hill Country Line',
  description: 'An interactive 3D train ride through Sri Lanka’s hill country, from Nanu Oya to Badulla.',
  // Under a base path (the GitHub Pages build) Turbopack links the generated apple-icon without it, so both icons are
  // listed by hand there; an explicit `icons` replaces the file-based ones. Normal builds use the files as they are.
  ...(BASE_PATH && {
    icons: {
      icon: { url: withBase('/icon.svg'), type: 'image/svg+xml', sizes: 'any' },
      apple: { url: withBase('/apple-icon'), type: 'image/png', sizes: '180x180' },
    },
  }),
}

/**
 * Runs before first paint: applies the stored reading theme (light / dark / system)
 * and the matching color-scheme, so reading pages never flash the wrong colour.
 * The only pre-mount localStorage access allowed (PROMPT.md §14, §19).
 */
const themeScript = `(function(){try{var d=document.documentElement,t=localStorage.getItem("udarata:reading-theme");if(t!=="light"&&t!=="dark")t="system";d.setAttribute("data-theme",t);var k=t==="system"?(window.matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light"):t;d.style.colorScheme=k}catch(e){}})()`

export default function RootLayout({ children }: LayoutProps<'/'>) {
  const fontVars = [yaldevi.variable, geist.variable, notoSinhala.variable, notoTamil.variable].join(' ')
  return (
    <html lang="en" data-theme="system" className={fontVars} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body>
        <LangProvider>
          <Suspense fallback={null}>
            <SceneHostLoader />
          </Suspense>
          <Header />
          {children}
          <Footer />
        </LangProvider>
      </body>
    </html>
  )
}
