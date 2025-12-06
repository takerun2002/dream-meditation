/**
 * Fal AI - スピリチュアル素材生成スクリプト
 * 
 * 使用方法:
 * 1. npm install @fal-ai/serverless-client
 * 2. FAL_KEY環境変数を設定
 * 3. node generate-assets-fal.js
 */

const fal = require('@fal-ai/serverless-client');

// Fal AI設定
fal.config({
  credentials: process.env.FAL_KEY
});

// 生成する素材リスト
const ASSETS_TO_GENERATE = [
  {
    name: 'cosmic-background',
    prompt: `Ethereal cosmic nebula background, deep purple and magenta gradient, 
             golden stardust particles floating, mystical aurora lights, 
             sacred geometry patterns subtly visible, spiritual meditation atmosphere,
             dreamy soft glow, high quality, seamless texture, 4K resolution,
             no text, no watermark`,
    negative_prompt: 'text, watermark, logo, people, faces, realistic photo',
    size: '1920x1080'
  },
  {
    name: 'sacred-geometry-overlay',
    prompt: `Sacred geometry mandala pattern, golden and purple glowing lines,
             flower of life, metatron's cube, ethereal light traces,
             transparent background effect, spiritual symbol, meditation visual,
             subtle and elegant, mystical energy, high quality`,
    negative_prompt: 'text, watermark, people, realistic, busy',
    size: '1024x1024'
  },
  {
    name: 'energy-orb',
    prompt: `Glowing spiritual energy orb, soft pink and purple gradient,
             ethereal light sphere, mystical aura, chakra energy ball,
             floating in dark space, magical sparkles around,
             isolated on black background, high quality render`,
    negative_prompt: 'text, watermark, multiple objects, people',
    size: '512x512'
  },
  {
    name: 'aurora-waves',
    prompt: `Ethereal aurora borealis waves, flowing spiritual energy ribbons,
             pink purple and gold colors, mystical light streams,
             dreamy atmosphere, cosmic energy flow, meditation visual,
             horizontal seamless pattern, dark background`,
    negative_prompt: 'text, watermark, landscape, mountains, people',
    size: '1920x512'
  },
  {
    name: 'stardust-particles',
    prompt: `Golden and pink stardust particles, magical sparkles,
             glittering light dots scattered, fairy dust effect,
             bokeh lights, spiritual energy particles,
             isolated on black background, high quality`,
    negative_prompt: 'text, watermark, people, objects',
    size: '1024x1024'
  },
  {
    name: 'chakra-symbols',
    prompt: `Seven chakra symbols aligned vertically, glowing energy centers,
             rainbow colors from red to violet, spiritual meditation art,
             ethereal glow effect, sacred symbols, kundalini energy,
             dark background, high quality spiritual illustration`,
    negative_prompt: 'text, watermark, people, realistic photo',
    size: '512x1024'
  },
  {
    name: 'lotus-flower',
    prompt: `Glowing lotus flower, pink and purple petals, ethereal light,
             sacred spiritual symbol, meditation visual, floating on water,
             mystical atmosphere, golden sparkles, enlightenment symbol,
             dark background, high quality render`,
    negative_prompt: 'text, watermark, people, realistic',
    size: '1024x1024'
  },
  {
    name: 'ancestor-spirits',
    prompt: `Ethereal guardian spirits, gentle glowing figures made of light,
             protective presence, soft purple and white aura,
             spiritual ancestors watching over, peaceful energy,
             subtle and respectful, mystical atmosphere, dark background`,
    negative_prompt: 'text, watermark, scary, horror, realistic faces',
    size: '1920x1080'
  }
];

async function generateAsset(asset) {
  console.log(`\n🎨 Generating: ${asset.name}...`);
  
  try {
    const result = await fal.subscribe('fal-ai/flux/dev', {
      input: {
        prompt: asset.prompt,
        negative_prompt: asset.negative_prompt,
        image_size: asset.size,
        num_inference_steps: 28,
        guidance_scale: 7.5,
        num_images: 1
      },
      logs: true,
      onQueueUpdate: (update) => {
        if (update.status === 'IN_PROGRESS') {
          console.log(`   ⏳ Processing...`);
        }
      }
    });
    
    if (result.images && result.images.length > 0) {
      console.log(`   ✅ Generated: ${result.images[0].url}`);
      return {
        name: asset.name,
        url: result.images[0].url,
        success: true
      };
    }
  } catch (error) {
    console.error(`   ❌ Error: ${error.message}`);
    return {
      name: asset.name,
      error: error.message,
      success: false
    };
  }
}

async function main() {
  console.log('========================================');
  console.log('🌟 Fal AI - スピリチュアル素材生成');
  console.log('========================================');
  
  if (!process.env.FAL_KEY) {
    console.error('\n❌ FAL_KEY環境変数を設定してください');
    console.log('\n設定方法:');
    console.log('  export FAL_KEY="your-api-key"');
    console.log('\nAPIキー取得: https://fal.ai/dashboard/keys');
    process.exit(1);
  }
  
  const results = [];
  
  for (const asset of ASSETS_TO_GENERATE) {
    const result = await generateAsset(asset);
    results.push(result);
    
    // レート制限対策
    await new Promise(resolve => setTimeout(resolve, 2000));
  }
  
  console.log('\n========================================');
  console.log('📋 生成結果サマリー');
  console.log('========================================\n');
  
  const successful = results.filter(r => r.success);
  const failed = results.filter(r => !r.success);
  
  console.log(`✅ 成功: ${successful.length}件`);
  console.log(`❌ 失敗: ${failed.length}件`);
  
  if (successful.length > 0) {
    console.log('\n📥 ダウンロードURL:');
    successful.forEach(r => {
      console.log(`\n${r.name}:`);
      console.log(`  ${r.url}`);
    });
  }
  
  // JSON出力
  const outputPath = './generated-assets.json';
  const fs = require('fs');
  fs.writeFileSync(outputPath, JSON.stringify(results, null, 2));
  console.log(`\n💾 結果をJSONに保存: ${outputPath}`);
}

main();



