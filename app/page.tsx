import Link from 'next/link'
import { puzzles } from '@/data/puzzles'
import { ConnectButton } from '@/components/ConnectButton'

export default function Page() {
  const levels: Array<'easy'|'normal'|'hard'> = ['easy','normal','hard']
  return (
    <main>
      <h1>Sudoku Mini</h1>
      <p>レベルを選んでプレイ。クリアで Base Sepolia のトークンを受け取れます。</p>
      <ConnectButton />
      {levels.map((lv) => (
        <section key={lv} style={{ marginTop: 24 }}>
          <h2>{lv.toUpperCase()}</h2>
          <ul>
            {puzzles[lv].map((p) => (
              <li key={p.id}>
                <Link href={`/play/${lv}/${p.id}`}>{p.id}</Link>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </main>
  )
}
