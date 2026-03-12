/* eslint-disable @typescript-eslint/no-require-imports */
const sharp = require('sharp');
const fs = require('fs');
const path = require('path');

const publicDir = path.join(__dirname, '..', 'public');

async function convertToWebP() {
  console.log('🔄 Converting images to WebP format...\n');

  // Convert banner.jpg to banner.webp with resize and optimization
  const bannerPath = path.join(publicDir, 'banner.jpg');
  if (fs.existsSync(bannerPath)) {
    try {
      await sharp(bannerPath)
        .resize(1920, null, {
          withoutEnlargement: true,
          fit: 'inside'
        })
        .webp({ quality: 75, effort: 6, smartSubsample: true })
        .toFile(path.join(publicDir, 'banner.webp'));
      console.log('✅ Converted banner.jpg → banner.webp (optimized)');
    } catch {
      console.log('⚠️  banner.jpg not found or failed to convert');
    }
  } else {
    console.log('⚠️  banner.jpg not found');
  }

  // Convert logo.png to logonew.webp
  const logoPath = path.join(publicDir, 'logo.png');
  if (fs.existsSync(logoPath)) {
    try {
      await sharp(logoPath)
        .webp({ quality: 90, effort: 6 })
        .toFile(path.join(publicDir, 'logonew.webp'));
      console.log('✅ Converted logo.png → logonew.webp');
    } catch {
      console.log('⚠️  logo.png not found or failed to convert');
    }
  } else {
    console.log('⚠️  logo.png not found');
  }

  console.log('\n✨ Conversion complete!');
}

convertToWebP().catch(console.error);
