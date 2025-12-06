# 🎨 Fal AI スピリチュアル素材生成ガイド

## 📋 概要
Fal AIのFlux（Nano Banana Pro相当）を使って、瞑想サイト用のスピリチュアル背景素材を生成します。

## 🔑 Step 1: APIキーの取得

1. **Fal AI にサインアップ**
   - https://fal.ai/ にアクセス
   - GitHubまたはGoogleアカウントでサインアップ

2. **APIキーを取得**
   - https://fal.ai/dashboard/keys にアクセス
   - 「Create Key」をクリック
   - キーをコピー

## 💻 Step 2: 環境設定

```bash
# プロジェクトフォルダに移動
cd /Users/okajima/引き寄せノート講座ローンチプロジェクト/spiritual-meditation-3d

# パッケージをインストール
npm install @fal-ai/serverless-client

# 環境変数を設定（APIキーを置き換えてください）
export FAL_KEY="YOUR_API_KEY_HERE"
```

## 🚀 Step 3: 素材を生成

```bash
# 生成スクリプトを実行
node generate-assets-fal.js
```

## 🎨 生成される素材

| 素材名 | 用途 | サイズ |
|--------|------|--------|
| cosmic-background | メイン背景 | 1920x1080 |
| sacred-geometry-overlay | 幾何学模様オーバーレイ | 1024x1024 |
| energy-orb | エネルギーオーブ | 512x512 |
| aurora-waves | オーロラエフェクト | 1920x512 |
| stardust-particles | 星屑パーティクル | 1024x1024 |
| chakra-symbols | チャクラシンボル | 512x1024 |
| lotus-flower | 蓮の花 | 1024x1024 |
| ancestor-spirits | 守護霊イメージ | 1920x1080 |

## 💰 料金目安

- Flux Dev: 約 $0.025/画像
- 8枚生成で約 $0.20（約30円）

## 🔧 カスタムプロンプトで生成

特定の素材だけ生成したい場合：

```javascript
// generate-single-asset.js
const fal = require('@fal-ai/serverless-client');

fal.config({ credentials: process.env.FAL_KEY });

async function generateSingle() {
  const result = await fal.subscribe('fal-ai/flux/dev', {
    input: {
      prompt: `Ethereal cosmic nebula, deep purple and magenta,
               golden stardust, sacred geometry, meditation atmosphere,
               4K, no text, no watermark`,
      negative_prompt: 'text, watermark, people, faces',
      image_size: '1920x1080',
      num_inference_steps: 28,
      guidance_scale: 7.5
    }
  });
  
  console.log('Generated:', result.images[0].url);
}

generateSingle();
```

## 📱 生成後の統合

1. 生成された画像URLをダウンロード
2. `assets/` フォルダに保存
3. HTMLで背景として使用：

```css
#background-layer {
  background-image: url('assets/cosmic-background.png');
  background-size: cover;
  background-position: center;
}
```

---

## ⚡ クイックスタート（コピペ用）

```bash
# 1. 依存関係インストール
cd /Users/okajima/引き寄せノート講座ローンチプロジェクト/spiritual-meditation-3d && npm install @fal-ai/serverless-client

# 2. APIキー設定（あなたのキーに置き換え）
export FAL_KEY="your-api-key-here"

# 3. 生成実行
node generate-assets-fal.js
```

## 📞 サポート

- Fal AI ドキュメント: https://fal.ai/docs
- Flux モデル: https://fal.ai/models/flux



