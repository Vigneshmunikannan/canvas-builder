const PDFDocument = require('pdfkit');
const streamBuffers = require('stream-buffers');

exports.generatePdfFromCanvas = (canvas) => {
  return new Promise((resolve, reject) => {
    try {
      if (!canvas) {
        throw new Error('Canvas is null or undefined');
      }

      if (!canvas.width || !canvas.height) {
        throw new Error('Canvas has invalid dimensions');
      }

      console.log('Creating PDF with dimensions:', canvas.width, 'x', canvas.height);

      const doc = new PDFDocument({
        size: [canvas.width, canvas.height],
        margin: 0,
        compress: true
      });
      
      const stream = new streamBuffers.WritableStreamBuffer({
        initialSize: (100 * 1024),   // start at 100 kilobytes.
        incrementAmount: (10 * 1024) // grow by 10 kilobytes each time buffer overflows.
      });

      doc.pipe(stream);
      
      // Convert canvas to PNG buffer with proper encoding
      const imgBuffer = canvas.toBuffer('image/png', { 
        compressionLevel: 9,
        filters: canvas.PNG_FILTER_NONE 
      });
      
      // Add the image to the PDF
      doc.image(imgBuffer, 0, 0, {
        width: canvas.width,
        height: canvas.height,
        align: 'center',
        valign: 'center'
      });
      
      doc.end();

      stream.on('finish', () => {
        const pdfBuffer = stream.getContents();
        if (!pdfBuffer || pdfBuffer.length === 0) {
          reject(new Error('Generated PDF buffer is empty'));
          return;
        }
        console.log('PDF generated successfully, size:', pdfBuffer.length, 'bytes');
        resolve(pdfBuffer);
      });

      stream.on('error', (err) => {
        console.error('Stream error:', err);
        reject(err);
      });

    } catch (err) {
      console.error('PDF Generation Error:', err);
      reject(err);
    }
  });
};
