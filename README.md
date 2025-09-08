# Farcaster Sudoku Mini App
> Next.js + TypeScript + Vercel + Wagmi + viem + Hardhat（Base Sepolia）

Farcaster の **Mini App** として動作する数独ゲームのテンプレートです。  
ユーザーがパズルをクリアすると、**Base Sepolia** 上の ERC-20（`SudokuRewardToken`）をミントして付与します。  
署名ベースの **`claimWithSig`** 方式を採用し、サーバーはオフチェーン署名のみで安全に報酬発行を制御できます。

---

> 詳細な API/コンポーネント/コントラクトのドキュメントは `docs/` を参照してください。

## 目次
- [主な特徴](#主な特徴)
- [アーキテクチャ](#アーキテクチャ)
- [ディレクトリ構成](#ディレクトリ構成)
- [セットアップ](#セットアップ)
  - [前提](#前提)
  - [依存インストール](#依存インストール)
  - [環境変数](#環境変数)
  - [ローカル実行](#ローカル実行)
- [コントラクト](#コントラクト)
  - [デプロイ](#デプロイ)
  - [署名者権限の付与](#署名者権限の付与)
- [Farcaster Mini App 連携](#farcaster-mini-app-連携)
- [ウォレット接続](#ウォレット接続)
- [ゲーム仕様](#ゲーム仕様)
- [よくあるエラーと対処](#よくあるエラーと対処)
- [スクリプト一覧](#スクリプト一覧)
- [Q&A](#qa)
- [ライセンス](#ライセンス)

---

## 主な特徴
- **Next.js (App Router) + TypeScript**：Vercel へ即デプロイ可能
- **Wagmi v2 + viem**：Base Wallet / Injected / Farcaster Mini App Provider に対応
- **Farcaster Mini App**：`/.well-known/farcaster.json` で起動権限・チェーン指定
- **ERC-20 報酬**：OpenZeppelin ベース。`claimWithSig` で署名者ロールのみが報酬を発行可能
- **数独**：3 レベル（easy/normal/hard）× 各 5 問を決定論的に生成
- **型安全**：`no-explicit-any` を回避するための型定義済み（Claim 構造体 / ABI 型付け）

---

## アーキテクチャ
```
[Client]
  ├── Sudoku UI（入力/検証ボタン）
  ├── wagmi コネクタでウォレット接続（Base Wallet 推奨）
  └── /api/verify へ解答 + アドレス送信
          │
          ▼
[Next.js Route (Node runtime)]
  ├── 盤面検証（seed尊重・行列/列/ブロック・解答一致）
  ├── Claim を生成（to/puzzleId/exp/nonce/amount/...）
  └── SIGNER_KEY で署名し `claim + sig` を返却
          │
          ▼
[Client]
  └── claimWithSig(claim, sig) を送信（Base Sepolia）
          │
          ▼
[ERC-20 Contract]
  ├── 署名者が SIGNER_ROLE か検証
  ├── exp / nonce / chainId / contractAddr を検証
  └── OKなら _mint(to, amount)
```

---

## ディレクトリ構成
```
app/
  .well-known/farcaster.json/route.ts    # Mini App マニフェスト
  api/verify/route.ts                    # 解答検証 & 署名発行 API（Node ランタイム）
  (game)/play/[level]/[id]/page.tsx      # 動的プレイ画面
  play/easy/easy-1/page.tsx              # 固定ページ例（任意）
  providers/miniapp.ts                   # Mini App ready
  providers/wagmi.tsx                    # WagmiConfig + コネクタ
components/
  SudokuGrid.tsx                         # 盤面 UI
contracts/
  SudokuRewardToken.sol                  # ERC-20 + claimWithSig
data/
  puzzles.ts                             # 3×5 問題生成
lib/
  sudoku.ts                              # 盤面検証
scripts/
  deploy.ts                              # hre.viem でデプロイ
  grant-signer.ts                        # SIGNER_ROLE 付与
  send-op-tx.ts                          # 送金テスト（任意）
abi/
  SudokuRewardToken.ts                   # ABI（satisfies Abi）
```

---

## セットアップ

### 前提
- Node.js **18+**（推奨 20+）
- pnpm / npm / yarn のいずれか
- Base Sepolia の ETH（ユーザーが請求トランザクションのガスを支払うため）

### 依存インストール
```bash
pnpm install
```

### 環境変数
`./.env.local`（Next）・`./.env`（Hardhat 共有にしたい場合）

```env
# Public RPC (client)
NEXT_PUBLIC_BASE_SEPOLIA_RPC=https://sepolia.base.org

# サーバー署名鍵（0x なしの64HEX）
SIGNER_KEY=aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa

# デプロイ済みトークンアドレス
TOKEN_ADDRESS=0xYourDeployedTokenAddress

# Hardhat 用
DEPLOYER_KEY=bbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbb

# 署名者アドレス（grant 用）
SIGNER_ADDRESS=0xSignerPublicAddress
```

> **SIGNER_KEY は 0x を付けずに保存**（API側で `0x${SIGNER_KEY}` と連結）。  
> Hardhat 側が `.env.local` を読まないときは `import 'dotenv/config'` を `hardhat.config.ts` に追加するか `.env` を併用。

### ローカル実行
```bash
pnpm dev
# http://localhost:3000
```

---

## コントラクト

### デプロイ
```bash
# Base Sepolia へデプロイ
npx hardhat run scripts/deploy.ts --network base_sepolia
# => 出力されたアドレスを TOKEN_ADDRESS に反映
```

### 署名者権限の付与
```bash
# SIGNER_KEY から導出した公開アドレスを SIGNER_ADDRESS にセット
npx hardhat run scripts/grant-signer.ts --network base_sepolia
```
以後、`/api/verify` が SIGNER_KEY で署名した Claim を、ユーザーが `claimWithSig` で行使するとミントされます。

---

## Farcaster Mini App 連携
- `app/.well-known/farcaster.json/route.ts` がマニフェストを返します。
- 重要フィールド：
  - `requiredChains: ['eip155:84532']`（Base Sepolia）
  - `requiredCapabilities: ['wallet.getEthereumProvider']`
- Vercel デプロイ後は `iconUrl` / `homeUrl` などを自サイトに更新してください。

---

## ウォレット接続
- `wagmi` のコネクタに **`farcasterMiniApp()` + `coinbaseWallet()` + `injected()`** を設定済み。
- Farcaster 内ではホスト（Base App）が Provider を注入 → **Connect with Farcaster** ボタンで接続。
- 通常ブラウザでは **Connect Base Wallet** ボタン（Coinbase/Base Wallet）、フォールバックで Injected。

> wagmi v2 では **React Query Provider** が必須です。`app/providers/react-query.tsx` を `layout.tsx` でラップしてください。

---

## ゲーム仕様
- レベル：`easy` / `normal` / `hard` の 3 段階
- 各レベル 5 問を **決定論的**に生成（同じ ID なら同じ seed）
- 解答検証はサーバーで実行（seed 尊重・完全性・正解一致を確認）
- 合格すると UI に **🎉 クリア！** と請求ボタンが表示

---

## よくあるエラーと対処

| 症状/エラー | 原因 | 対処 |
|---|---|---|
| `No QueryClient set, use QueryClientProvider...` | wagmi v2 は React Query 必須 | 最上位で `<QueryClientProvider>` をラップ |
| `crypto.randomUUID is not a function` | Edge ランタイムや Web Crypto 差異 | `export const runtime = 'nodejs'` を API に付与し `node:crypto` の `randomUUID` を使用 |
| `BigInt literals are not available...` | tsconfig の target が古い | `target: ES2020+` / `lib: ES2020+` に更新 |
| `Unexpected any` | `any` が残っている | Claim/ABI に型を付ける（`satisfies Abi` / `ClaimStruct`） |
| `status === 'connecting'` が型エラー | v2 に `'connecting'` は無い | `isPending` を使用 |
| `pendingConnector` が存在しない | v1 の API | v2 は `variables?.connector` を使用 |
| Hardhat: `'type' does not exist` / `'type' is missing` | Hardhat の型差異 | 環境に合わせ `type: 'http'` を付ける or 外す。最新版へ更新推奨 |
| `Module '"hardhat"' has no exported member 'viem'` | import 方式の違い | `hre.viem` を使用（`import '@nomicfoundation/hardhat-viem'` 必須） |
| `Property 'viem' does not exist on HRE` | 型拡張が読まれていない | tsconfig `types: ["hardhat"]` + 補助 d.ts（`types/hardhat-viem.d.ts`） |
| 送金スクリプト: `wallet.account` が undefined | accounts 未設定 | `networks.*.accounts` に秘密鍵を設定 |
| 送金スクリプト: `chain` が必須の型エラー | viem の型仕様 | `sendTransaction({ account, chain, ... })` として `chain` を渡す |

---

## スクリプト一覧
```bash
# Next.js
pnpm dev
pnpm build && pnpm start

# Hardhat
npx hardhat run scripts/deploy.ts --network base_sepolia
npx hardhat run scripts/grant-signer.ts --network base_sepolia

# 送金（任意）
TO=0x... AMOUNT_ETH=0.001 \
npx hardhat run scripts/send-op-tx.ts --network base_sepolia
```

---

## Q&A
**Q. 報酬はどこに入る？**  
A. 「接続しているあなたの EVM アドレス」に直接ミントされます（Base Sepolia）。

**Q. 誰がガスを払う？**  
A. ユーザーのウォレットが支払います。サーバーは署名のみ。

**Q. SIGNER_KEY の保管は？**  
A. `.env.local`（ローカル）/ Vercel の環境変数（本番）に保存。**0x 無しの 64HEX**。公開しないでください。

---

## ライセンス
MIT License
