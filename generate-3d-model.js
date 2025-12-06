/**
 * 🎮 Fal AI - 2D画像から3Dモデル生成スクリプト
 * 
 * KINMANの2D画像から3Dモデル(.glb)を生成します
 * 
 * 使用方法:
 * 1. npm install @fal-ai/serverless-client node-fetch
 * 2. export FAL_KEY="your-api-key"
 * 3. node generate-3d-model.js
 */

const fal = require('@fal-ai/serverless-client');
const fs = require('fs');
const path = require('path');

// Fal AI設定
fal.config({
  credentials: process.env.FAL_KEY
});

// 入力画像パス
const INPUT_IMAGE = path.join(__dirname, '..', '3DモデルKINMAN.png');
const OUTPUT_DIR = __dirname;

async function imageToBase64(imagePath) {
  const imageBuffer = fs.readFileSync(imagePath);
  const base64 = imageBuffer.toString('base64');
  const ext = path.extname(imagePath).slice(1);
  return `data:image/${ext};base64,${base64}`;
}

async function generate3DModel() {
  console.log('========================================');
  console.log('🎮 Fal AI - KINMAN 3Dモデル生成');
  console.log('========================================\n');
  
  if (!process.env.FAL_KEY) {
    console.error('❌ FAL_KEY環境変数を設定してください');
    console.log('\n設定方法:');
    console.log('  export FAL_KEY="your-api-key"');
    console.log('\nAPIキー取得: https://fal.ai/dashboard/keys');
    process.exit(1);
  }
  
  if (!fs.existsSync(INPUT_IMAGE)) {
    console.error(`❌ 画像が見つかりません: ${INPUT_IMAGE}`);
    process.exit(1);
  }
  
  console.log(`📷 入力画像: ${INPUT_IMAGE}`);
  console.log('🔄 3Dモデル生成中...\n');
  
  try {
    // 画像をBase64に変換
    const imageData = await imageToBase64(INPUT_IMAGE);
    
    // TripoSR - 画像から3Dモデル生成（高速）
    console.log('🚀 TripoSR で3Dモデル生成中...');
    
    const result = await fal.subscribe('fal-ai/triposr', {
      input: {
        image_url: imageData,
        output_format: 'glb',
        foreground_ratio: 0.9,
        mc_resolution: 256
      },
      logs: true,
      onQueueUpdate: (update) => {
        if (update.status === 'IN_PROGRESS') {
          console.log('   ⏳ 処理中...');
        }
      }
    });
    
    if (result.model_mesh && result.model_mesh.url) {
      console.log('\n✅ 3Dモデル生成成功！');
      console.log(`📥 ダウンロードURL: ${result.model_mesh.url}`);
      
      // URLを保存
      const urlFile = path.join(OUTPUT_DIR, 'kinman-3d-url.txt');
      fs.writeFileSync(urlFile, result.model_mesh.url);
      console.log(`💾 URLを保存: ${urlFile}`);
      
      // ダウンロード指示
      console.log('\n📥 ダウンロードコマンド:');
      console.log(`curl -o "${path.join(OUTPUT_DIR, 'kinman.glb')}" "${result.model_mesh.url}"`);
      
      return result.model_mesh.url;
    }
    
  } catch (error) {
    console.error('❌ エラー:', error.message);
    
    // 代替: Instant Mesh を試す
    console.log('\n🔄 代替モデル (Instant Mesh) を試行中...');
    
    try {
      const imageData = await imageToBase64(INPUT_IMAGE);
      
      const result2 = await fal.subscribe('fal-ai/instant-mesh', {
        input: {
          image_url: imageData,
          output_format: 'glb'
        },
        logs: true,
        onQueueUpdate: (update) => {
          if (update.status === 'IN_PROGRESS') {
            console.log('   ⏳ 処理中...');
          }
        }
      });
      
      if (result2.model_mesh && result2.model_mesh.url) {
        console.log('\n✅ 3Dモデル生成成功！');
        console.log(`📥 ダウンロードURL: ${result2.model_mesh.url}`);
        return result2.model_mesh.url;
      }
    } catch (error2) {
      console.error('❌ 代替モデルも失敗:', error2.message);
    }
  }
  
  return null;
}

// 実行
generate3DModel().then(url => {
  if (url) {
    console.log('\n========================================');
    console.log('🎉 完了！');
    console.log('========================================');
    console.log('\n次のステップ:');
    console.log('1. 上記URLから kinman.glb をダウンロード');
    console.log('2. spiritual-meditation-3d/ フォルダに配置');
    console.log('3. Three.js GLTFLoader で読み込み');
  }
});



