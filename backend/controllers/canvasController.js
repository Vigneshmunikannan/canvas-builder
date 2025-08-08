const { createCanvas, loadImage } = require('canvas');
const pdfService = require('../services/pdfService');
const imageProcessor = require('../utils/imageProcessor');

let canvas = null;
let ctx = null;
let canvasElements = [];

// Default values
const DEFAULT_SIZE = { width: 100, height: 100 };
const DEFAULT_POSITION = { x: 10, y: 10 };
const DEFAULT_RADIUS = 50;
const DEFAULT_COLOR = '#000000';

// Initialize canvas with dimensions
exports.initCanvas = (req, res) => {
  try {
    if (canvas) {
      return res.status(400).json({ error: 'Canvas already initialized. Please clear before creating a new one.' });
    }
    const { width, height } = req.body;
    if (!width || !height || width <= 0 || height <= 0) {
      return res.status(400).json({ error: 'Invalid canvas dimensions.' });
    }
    canvas = createCanvas(width, height);
    ctx = canvas.getContext('2d');
    canvasElements = [];
    ctx.clearRect(0, 0, width, height);
    res.json({ message: 'Canvas initialized.', width, height });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Failed to initialize canvas.' });
  }
};

// Validate and normalize element properties
function validateElement(element, canvasWidth, canvasHeight) {
  const validated = { ...element };
  
  // Ensure type is valid
  const validTypes = ['rectangle', 'circle', 'triangle', 'ellipse', 'text', 'image'];
  if (!validTypes.includes(element.type)) {
    validated.type = 'rectangle';
  }

  // Validate position
  validated.x = Math.max(0, Math.min(canvasWidth - 1, parseInt(element.x) || DEFAULT_POSITION.x));
  validated.y = Math.max(0, Math.min(canvasHeight - 1, parseInt(element.y) || DEFAULT_POSITION.y));

  // Validate size based on type
  switch (validated.type) {
    case 'rectangle':
      validated.width = Math.max(10, Math.min(canvasWidth, parseInt(element.width) || DEFAULT_SIZE.width));
      validated.height = Math.max(10, Math.min(canvasHeight, parseInt(element.height) || DEFAULT_SIZE.height));
      
      // Check if element goes beyond canvas bounds
      if (validated.x + validated.width > canvasWidth || validated.y + validated.height > canvasHeight) {
        // Reposition to empty space
        const emptySpace = findEmptySpace(canvasWidth, canvasHeight, validated.width, validated.height);
        validated.x = emptySpace.x;
        validated.y = emptySpace.y;
      }
      break;
      
    case 'circle':
      validated.radius = Math.max(5, Math.min(Math.min(canvasWidth, canvasHeight) / 2, parseInt(element.radius) || DEFAULT_RADIUS));
      
      // Check bounds
      if (validated.x - validated.radius < 0 || validated.x + validated.radius > canvasWidth ||
          validated.y - validated.radius < 0 || validated.y + validated.radius > canvasHeight) {
        const emptySpace = findEmptySpace(canvasWidth, canvasHeight, validated.radius * 2, validated.radius * 2);
        validated.x = emptySpace.x + validated.radius;
        validated.y = emptySpace.y + validated.radius;
      }
      break;
      
    case 'triangle':
      validated.size = Math.max(10, Math.min(Math.min(canvasWidth, canvasHeight), parseInt(element.size) || DEFAULT_SIZE.width));
      
      // Check bounds for triangle
      if (validated.x + validated.size > canvasWidth || validated.y + validated.size > canvasHeight) {
        const emptySpace = findEmptySpace(canvasWidth, canvasHeight, validated.size, validated.size);
        validated.x = emptySpace.x;
        validated.y = emptySpace.y;
      }
      break;
      
    case 'ellipse':
      validated.rx = Math.max(5, Math.min(canvasWidth / 2, parseInt(element.rx) || DEFAULT_SIZE.width / 2));
      validated.ry = Math.max(5, Math.min(canvasHeight / 2, parseInt(element.ry) || DEFAULT_SIZE.height / 2));
      
      // Check bounds
      if (validated.x - validated.rx < 0 || validated.x + validated.rx > canvasWidth ||
          validated.y - validated.ry < 0 || validated.y + validated.ry > canvasHeight) {
        const emptySpace = findEmptySpace(canvasWidth, canvasHeight, validated.rx * 2, validated.ry * 2);
        validated.x = emptySpace.x + validated.rx;
        validated.y = emptySpace.y + validated.ry;
      }
      break;
      
    case 'text':
      validated.fontSize = Math.max(8, Math.min(72, parseInt(element.fontSize) || 16));
      validated.text = String(element.text || 'Text');
      
      // Estimate text width
      const textWidth = validated.text.length * (validated.fontSize * 0.6);
      const textHeight = validated.fontSize;
      
      if (validated.x + textWidth > canvasWidth || validated.y + textHeight > canvasHeight) {
        const emptySpace = findEmptySpace(canvasWidth, canvasHeight, textWidth, textHeight);
        validated.x = emptySpace.x;
        validated.y = emptySpace.y + textHeight;
      }
      break;
      
    case 'image':
      validated.width = Math.max(10, Math.min(canvasWidth, parseInt(element.width) || DEFAULT_SIZE.width));
      validated.height = Math.max(10, Math.min(canvasHeight, parseInt(element.height) || DEFAULT_SIZE.height));
      
      if (validated.x + validated.width > canvasWidth || validated.y + validated.height > canvasHeight) {
        const emptySpace = findEmptySpace(canvasWidth, canvasHeight, validated.width, validated.height);
        validated.x = emptySpace.x;
        validated.y = emptySpace.y;
      }
      break;
  }

  // Validate color
  validated.color = /^#[0-9A-F]{6}$/i.test(element.color) ? element.color : DEFAULT_COLOR;

  return validated;
}

// Find empty space for repositioning
function findEmptySpace(canvasWidth, canvasHeight, elementWidth, elementHeight) {
  // Simple grid-based approach to find empty space
  const gridSize = 20;
  for (let x = 0; x < canvasWidth - elementWidth; x += gridSize) {
    for (let y = 0; y < canvasHeight - elementHeight; y += gridSize) {
      let canPlace = true;
      
      // Check against existing elements
      for (const existing of canvasElements) {
        const existingRight = existing.x + (existing.width || existing.size || existing.radius * 2 || 0);
        const existingBottom = existing.y + (existing.height || existing.size || existing.radius * 2 || 0);
        const newRight = x + elementWidth;
        const newBottom = y + elementHeight;
        
        if (x < existingRight && newRight > existing.x && 
            y < existingBottom && newBottom > existing.y) {
          canPlace = false;
          break;
        }
      }
      
      if (canPlace) {
        return { x, y };
      }
    }
  }
  
  // Fallback to top-left if no space found
  return { x: 10, y: 10 };
}

// Add element to canvas
exports.addElement = async (req, res) => {
  try {
    if (!canvas) {
      return res.status(400).json({ error: 'Canvas not initialized.' });
    }
    
    const element = validateElement(req.body, canvas.width, canvas.height);
    canvasElements.push(element);
    
    // Draw all elements fresh
    redrawCanvas();
    res.json({ 
      message: 'Element added.', 
      element,
      warnings: element.x !== req.body.x || element.y !== req.body.y ? 
        'Element repositioned to fit within canvas bounds.' : null
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Failed to add element.' });
  }
};

// Update element
exports.updateElement = async (req, res) => {
  try {
    if (!canvas) {
      return res.status(400).json({ error: 'Canvas not initialized.' });
    }
    
    const { id } = req.params;
    const elementIndex = canvasElements.findIndex(el => el.id === id);
    
    if (elementIndex === -1) {
      return res.status(404).json({ error: 'Element not found.' });
    }
    
    const updatedElement = validateElement({ ...canvasElements[elementIndex], ...req.body }, canvas.width, canvas.height);
    canvasElements[elementIndex] = updatedElement;
    
    redrawCanvas();
    res.json({ 
      message: 'Element updated.', 
      element: updatedElement,
      warnings: updatedElement.x !== req.body.x || updatedElement.y !== req.body.y ? 
        'Element repositioned to fit within canvas bounds.' : null
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Failed to update element.' });
  }
};

async function redrawCanvas() {
  const width = canvas.width;
  const height = canvas.height;
  ctx.clearRect(0, 0, width, height);

  for (const element of canvasElements) {
    switch (element.type) {
      case 'rectangle':
        ctx.fillStyle = element.color;
        ctx.fillRect(element.x, element.y, element.width, element.height);
        break;
      case 'circle':
        ctx.fillStyle = element.color;
        ctx.beginPath();
        ctx.arc(element.x, element.y, element.radius, 0, 2 * Math.PI);
        ctx.fill();
        break;
      case 'text':
        ctx.fillStyle = element.color;
        ctx.font = `${element.fontSize}px sans-serif`;
        ctx.fillText(element.text, element.x, element.y);
        break;
      case 'image':
        try {
          const img = await loadImage(element.src);
          ctx.drawImage(img, element.x, element.y, element.width, element.height);
        } catch (e) {
          console.error('Error loading image:', e);
        }
        break;
    }
  }
}

// Export canvas as PDF
exports.exportPdf = async (req, res) => {
  try {
    if (!canvas) {
      return res.status(400).json({ error: 'Canvas not initialized.' });
    }
    const pdfBuffer = await pdfService.generatePdfFromCanvas(canvas);
    // Clear canvas and elements after export
    canvas = null;
    ctx = null;
    canvasElements = [];

    res.setHeader('Content-Disposition', 'attachment; filename=canvas.pdf');
    res.setHeader('Content-Type', 'application/pdf');
    res.send(pdfBuffer);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Failed to export PDF.' });
  }
};

// Upload image endpoint for file uploads
exports.uploadImage = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'No image file uploaded.' });
    }
    // Use sharp to optimize image size & format
    const optimizedBuffer = await imageProcessor.optimizeImage(req.file.buffer);
    res.json({
      message: 'Image uploaded and optimized successfully.',
      imageData: optimizedBuffer.toString('base64'),
      mimeType: req.file.mimetype
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Image upload failed.' });
  }
};
