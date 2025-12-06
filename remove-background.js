/**
 * 🎨 Fal AI - 背景除去スクリプト
 * 
 * KINMANの画像から背景を除去して透過PNGを生成
 * 
 * 使用方法:
 * 1. npm install @fal-ai/serverless-client
 * 2. export FAL_KEY="your-api-key"
 * 3. node remove-background.js
 */

const fal = require('@fal-ai/serverless-client');
const fs = require('fs');
const path = require('path');
const https = require('https');

// Fal AI設定
fal.config({
  credentials: process.env.FAL_KEY
});

// 入力画像パス（座っているKINMAN）
const INPUT_IMAGE = path.join(__dirname, '..', 'KINMANアイコン座.png');
const OUTPUT_IMAGE = path.join(__dirname, 'kinman-transparent.png');

async function imageToBase64(imagePath) {
  const imageBuffer = fs.readFileSync(imagePath);
  const base64 = imageBuffer.toString('base64');
  const ext = path.extname(imagePath).slice(1);
  return `data:image/${ext};base64,${base64}`;
}

async function downloadImage(url, outputPath) {
  return new Promise((resolve, reject) => {
    const file = fs.createWriteStream(outputPath);
    https.get(url, (response) => {
      response.pipe(file);
      file.on('finish', () => {
        file.close();
        resolve();
      });
    }).on('error', (err) => {
      fs.unlink(outputPath, () => {});
      reject(err);
    });
  });
}

async function removeBackground() {
  console.log('========================================');
  console.log('🎨 Fal AI - KINMAN 背景除去');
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
  console.log('🔄 背景除去中...\n');
  
  try {
    const imageData = await imageToBase64(INPUT_IMAGE);
    
    // Fal AI の背景除去API
    const result = await fal.subscribe('fal-ai/birefnet', {
      input: {
        image_url: imageData
      },
      logs: true,
      onQueueUpdate: (update) => {
        if (update.status === 'IN_PROGRESS') {
          console.log('   ⏳ 処理中...');
        }
      }
    });
    
    if (result.image && result.image.url) {
      console.log('\n✅ 背景除去成功！');
      console.log(`📥 ダウンロードURL: ${result.image.url}`);
      
      // 画像をダウンロード
      console.log(`\n💾 ダウンロード中...`);
      await downloadImage(result.image.url, OUTPUT_IMAGE);
      console.log(`✅ 保存完了: ${OUTPUT_IMAGE}`);
      
      return result.image.url;
    }
    
  } catch (error) {
    console.error('❌ エラー:', error.message);
    
    // 代替API を試す
    console.log('\n🔄 代替API (rembg) を試行中...');
    
    try {
      const imageData = await imageToBase64(INPUT_IMAGE);
      
      const result2 = await fal.subscribe('fal-ai/imageutils/rembg', {
        input: {
          image_url: imageData
        },
        logs: true
      });
      
      if (result2.image && result2.image.url) {
        console.log('\n✅ 背景除去成功！');
        console.log(`📥 ダウンロードURL: ${result2.image.url}`);
        
        await downloadImage(result2.image.url, OUTPUT_IMAGE);
        console.log(`✅ 保存完了: ${OUTPUT_IMAGE}`);
        
        return result2.image.url;
      }
    } catch (error2) {
      console.error('❌ 代替APIも失敗:', error2.message);
    }
  }
  
  return null;
}

// 実行
removeBackground().then(url => {
  if (url) {
    console.log('\n========================================');
    console.log('🎉 完了！');
    console.log('========================================');
    console.log('\n次のステップ:');
    console.log('1. kinman-transparent.png が生成されました');
    console.log('2. meditation-crystal.html で使用されます');
  }
});

