import { NextResponse } from 'next/server'

export function GET() {
  return NextResponse.json({
    miniapp: {
      version: '1',
      name: 'Sudoku Mini',
      iconUrl: 'https://your-domain/icon.png',
      homeUrl: 'https://your-domain',
      splashImageUrl: 'https://your-domain/logo.png',
      splashBackgroundColor: '#ffffff',
      requiredChains: ['eip155:84532'],
      requiredCapabilities: ['wallet.getEthereumProvider']
    }
  })
}
