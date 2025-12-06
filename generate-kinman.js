/**
 * 🎨 Fal AI - KINMAN画像生成スクリプト
 * 
 * キャラクターシートを参考に、瞑想ポーズの新しいKINMAN画像を生成
 */

const fal = require('@fal-ai/serverless-client');
const fs = require('fs');
const path = require('path');
const https = require('https');

fal.config({
  credentials: process.env.FAL_KEY
});

const INPUT_IMAGE = path.join(__dirname, '..', '3DモデルKINMAN.png');
const OUTPUT_DIR = __dirname;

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

async function generateKinman() {
  console.log('========================================');
  console.log('🎨 Fal AI - KINMAN画像生成');
  console.log('========================================\n');
  
  if (!process.env.FAL_KEY) {
    console.error('❌ FAL_KEY環境変数を設定してください');
    process.exit(1);
  }
  
  const imageData = await imageToBase64(INPUT_IMAGE);
  
  // プロンプト: 瞑想ポーズのKINMAN（透過背景）
  const prompt = `cute chibi anime boy character, golden blonde hair, brown eyes, wearing white traditional Japanese gi (martial arts uniform), sitting in meditation pose with hands together, peaceful expression, spiritual atmosphere, soft golden glow around character, transparent background, high quality anime art style, adorable chibi proportions, detailed anime illustration`;
  
  const negativePrompt = `background, scenery, white background, gray background, multiple characters, deformed, ugly, bad anatomy, bad eyes, distorted face, extra limbs`;

  console.log('📷 参照画像:', INPUT_IMAGE);
  console.log('🎨 プロンプト:', prompt.substring(0, 80) + '...');
  console.log('\n🔄 画像生成中...\n');

  try {
    // Flux Dev Image-to-Image を使用
    const result = await fal.subscribe('fal-ai/flux/dev/image-to-image', {
      input: {
        image_url: imageData,
        prompt: prompt,
        strength: 0.65,
        num_inference_steps: 28,
        guidance_scale: 7.5,
        image_size: "square_hd"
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
      await downloadImage(result.images[0].url, outputPath);
      console.log(`✅ 保存: ${outputPath}`);
      
      // 背景除去
      console.log('\n🔄 背景除去中...');
      const bgResult = await fal.subscribe('fal-ai/birefnet', {
        input: { image_url: result.images[0].url },
        logs: true
      });
      
      if (bgResult.image && bgResult.image.url) {
        const transparentPath = path.join(OUTPUT_DIR, 'kinman-transparent.png');
        await downloadImage(bgResult.image.url, transparentPath);
        console.log(`✅ 透過PNG保存: ${transparentPath}`);
      }
      
      return true;
    }
  } catch (error) {
    console.error('❌ Flux失敗:', error.message);
  }

  // 代替: SDXL を試す
  console.log('\n🔄 代替モデル (SDXL) を試行...');
  
  try {
    const result2 = await fal.subscribe('fal-ai/fast-sdxl', {
      input: {
        prompt: prompt,
        negative_prompt: negativePrompt,
        image_size: "square_hd",
        num_inference_steps: 30,
        guidance_scale: 7.5,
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
      }
      
      return true;
    }
  } catch (error2) {
    console.error('❌ SDXL失敗:', error2.message);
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



