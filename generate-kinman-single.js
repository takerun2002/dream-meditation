/**
 * 🎨 Fal AI - 単体KINMAN画像生成
 * 
 * 瞑想ポーズの可愛いKINMANを1体だけ生成
 */

const fal = require('@fal-ai/serverless-client');
const fs = require('fs');
const path = require('path');
const https = require('https');

fal.config({
  credentials: process.env.FAL_KEY
});

const OUTPUT_DIR = __dirname;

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

async function generateKinman() {
  console.log('========================================');
  console.log('🎨 Fal AI - 単体KINMAN画像生成');
  console.log('========================================\n');
  
  if (!process.env.FAL_KEY) {
    console.error('❌ FAL_KEY環境変数を設定してください');
    process.exit(1);
  }

  // シンプルで明確なプロンプト（単体キャラクター強調）
  const prompt = `single cute chibi boy meditating, golden blonde short hair, big brown eyes, wearing white Japanese gi uniform, sitting cross-legged with hands in prayer position, peaceful happy expression, soft golden aura glow, centered composition, simple dark purple gradient background, high quality digital anime art, adorable chibi style, one character only, full body`;
  
  const negativePrompt = `multiple characters, character sheet, turnaround, reference sheet, white background, text, watermark, deformed, ugly, bad anatomy, bad eyes, extra limbs, blurry, low quality`;

  console.log('🎨 プロンプト:', prompt.substring(0, 80) + '...');
  console.log('\n🔄 画像生成中...\n');

  try {
    // SDXL で生成（Text-to-Image）
    const result = await fal.subscribe('fal-ai/fast-sdxl', {
      input: {
        prompt: prompt,
        negative_prompt: negativePrompt,
        image_size: "square_hd",
        num_inference_steps: 35,
        guidance_scale: 8,
        num_images: 1
      },
      logs: true,
      onQueueUpdate: (update) => {
        if (update.status === 'IN_PROGRESS') {
          console.log('   ⏳ 処理中...');
        }
      }
    });

    if (result.images && result.images.length > 0) {
      const outputPath = path.join(OUTPUT_DIR, 'kinman-generated.png');
      console.log('\n✅ 生成成功！');
      console.log(`📥 URL: ${result.images[0].url}`);
      await downloadImage(result.images[0].url, outputPath);
      console.log(`✅ 保存: ${outputPath}`);
      
      // 背景除去
      console.log('\n🔄 背景除去中...');
      const bgResult = await fal.subscribe('fal-ai/birefnet', {
        input: { image_url: result.images[0].url },
        logs: true,
        onQueueUpdate: (update) => {
          if (update.status === 'IN_PROGRESS') {
            console.log('   ⏳ 処理中...');
          }
        }
      });
      
      if (bgResult.image && bgResult.image.url) {
        const transparentPath = path.join(OUTPUT_DIR, 'kinman-transparent.png');
        await downloadImage(bgResult.image.url, transparentPath);
        console.log(`✅ 透過PNG保存: ${transparentPath}`);
        return true;
      }
    }
  } catch (error) {
    console.error('❌ SDXL失敗:', error.message);
  }

  // 代替: Flux Schnell
  console.log('\n🔄 代替モデル (Flux Schnell) を試行...');
  
  try {
    const result2 = await fal.subscribe('fal-ai/flux/schnell', {
      input: {
        prompt: prompt,
        image_size: "square_hd",
        num_inference_steps: 4,
        num_images: 1
      },
      logs: true,
      onQueueUpdate: (update) => {
        if (update.status === 'IN_PROGRESS') {
          console.log('   ⏳ 処理中...');
        }
      }
    });

    if (result2.images && result2.images.length > 0) {
      const outputPath = path.join(OUTPUT_DIR, 'kinman-generated.png');
      console.log('\n✅ 生成成功！');
      await downloadImage(result2.images[0].url, outputPath);
      console.log(`✅ 保存: ${outputPath}`);
      
      // 背景除去
      console.log('\n🔄 背景除去中...');
      const bgResult = await fal.subscribe('fal-ai/birefnet', {
        input: { image_url: result2.images[0].url },
        logs: true
      });
      
      if (bgResult.image && bgResult.image.url) {
        const transparentPath = path.join(OUTPUT_DIR, 'kinman-transparent.png');
        await downloadImage(bgResult.image.url, transparentPath);
        console.log(`✅ 透過PNG保存: ${transparentPath}`);
        return true;
      }
    }
  } catch (error2) {
    console.error('❌ Flux失敗:', error2.message);
  }

  return false;
}

generateKinman().then(success => {
  if (success) {
    console.log('\n========================================');
    console.log('🎉 完了！kinman-transparent.png が生成されました');
    console.log('========================================');
  } else {
    console.log('\n❌ 生成に失敗しました');
  }
});



