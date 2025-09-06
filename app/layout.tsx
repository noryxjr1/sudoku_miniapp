import './globals.css'
import { ReactNode } from 'react'
import { MiniAppReady } from './providers/miniapp'
import { Web3Provider } from './providers/wagmi'
import { ReactQueryProvider } from './providers/react-query'

export const metadata = {
  title: 'Sudoku Mini',
  description: 'Farcaster Mini App: Sudoku with Base Sepolia rewards',
}

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="ja">
      <body>
        <MiniAppReady />
        <ReactQueryProvider>
          <Web3Provider>{children}</Web3Provider>
        </ReactQueryProvider>
      </body>
    </html>
  )
}
