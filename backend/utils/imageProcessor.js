const sharp = require('sharp');

exports.optimizeImage = async (buffer) => {
  // Resize max width or height to 1024px max & compress JPEG/PNG
  return sharp(buffer)
    .resize({ width: 1024, height: 1024, fit: 'inside' })
    .jpeg({ quality: 80 })
    .toBuffer();
};
