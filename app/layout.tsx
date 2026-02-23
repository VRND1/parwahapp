import type { Metadata } from 'next'
import './globals.css'
import { QueryProvider } from './components/QueryProvider'


export const metadata: Metadata = {
  title: 'ParWahFin',
  description: 'ParWahFin Enterprise System',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body>
        <QueryProvider>
          {children}
        </QueryProvider>
      </body>
    </html>
  )
}
