// Validation utilities for canvas elements
export const DEFAULT_SIZE = { width: 100, height: 100 };
export const DEFAULT_POSITION = { x: 10, y: 10 };
export const DEFAULT_RADIUS = 50;
export const DEFAULT_COLOR = '#000000';
export const MIN_SIZE = 10;
export const MAX_SIZE = 2000;

export const validateElement = (element, canvasWidth = 800, canvasHeight = 600) => {
  const validated = { ...element };
  
  // Ensure type is valid
  const validTypes = ['rectangle', 'circle', 'triangle', 'ellipse', 'diamond', 'hexagon', 'text', 'image'];
  if (!validTypes.includes(element.type)) {
    validated.type = 'rectangle';
  }

  // Validate position
  validated.x = Math.max(0, Math.min(canvasWidth - 1, parseInt(element.x) || DEFAULT_POSITION.x));
  validated.y = Math.max(0, Math.min(canvasHeight - 1, parseInt(element.y) || DEFAULT_POSITION.y));

  // Validate size based on type
  switch (validated.type) {
    case 'rectangle':
    case 'image':
      validated.width = Math.max(MIN_SIZE, Math.min(canvasWidth, parseInt(element.width) || DEFAULT_SIZE.width));
      validated.height = Math.max(MIN_SIZE, Math.min(canvasHeight, parseInt(element.height) || DEFAULT_SIZE.height));
      
      // Check bounds and reposition if needed
      if (validated.x + validated.width > canvasWidth) {
        validated.x = Math.max(0, canvasWidth - validated.width);
      }
      if (validated.y + validated.height > canvasHeight) {
        validated.y = Math.max(0, canvasHeight - validated.height);
      }
      break;
      
    case 'circle':
      validated.radius = Math.max(5, Math.min(Math.min(canvasWidth, canvasHeight) / 2, parseInt(element.radius) || DEFAULT_RADIUS));
      
      // Ensure circle stays within bounds
      validated.x = Math.max(validated.radius, Math.min(canvasWidth - validated.radius, validated.x));
      validated.y = Math.max(validated.radius, Math.min(canvasHeight - validated.radius, validated.y));
      break;
      
    case 'ellipse':
      validated.rx = Math.max(5, Math.min(canvasWidth / 2, parseInt(element.rx) || DEFAULT_SIZE.width / 2));
      validated.ry = Math.max(5, Math.min(canvasHeight / 2, parseInt(element.ry) || DEFAULT_SIZE.height / 2));
      
      // Ensure ellipse stays within bounds
      validated.x = Math.max(validated.rx, Math.min(canvasWidth - validated.rx, validated.x));
      validated.y = Math.max(validated.ry, Math.min(canvasHeight - validated.ry, validated.y));
      break;
      
    case 'triangle':
    case 'diamond':
    case 'hexagon':
      validated.size = Math.max(MIN_SIZE, Math.min(Math.min(canvasWidth, canvasHeight), parseInt(element.size) || DEFAULT_SIZE.width));
      
      // Ensure shape stays within bounds
      if (validated.x + validated.size > canvasWidth) {
        validated.x = Math.max(0, canvasWidth - validated.size);
      }
      if (validated.y + validated.size > canvasHeight) {
        validated.y = Math.max(0, canvasHeight - validated.size);
      }
      break;
      
    case 'text':
      validated.fontSize = Math.max(8, Math.min(72, parseInt(element.fontSize) || 16));
      validated.text = String(element.text || 'Text').substring(0, 100);
      
      // Estimate text dimensions
      const textWidth = validated.text.length * (validated.fontSize * 0.6);
      const textHeight = validated.fontSize * 1.2;
      
      if (validated.x + textWidth > canvasWidth) {
        validated.x = Math.max(0, canvasWidth - textWidth);
      }
      if (validated.y > canvasHeight) {
        validated.y = Math.max(textHeight, canvasHeight - textHeight);
      }
      break;
      
    default:
      break;
  }

  // Validate color
  validated.color = /^#[0-9A-F]{6}$/i.test(element.color) ? element.color : DEFAULT_COLOR;

  return validated;
};

export const findEmptySpace = (canvasWidth, canvasHeight, elementWidth, elementHeight, existingElements = []) => {
  // Simple grid-based approach to find empty space
  const gridSize = 20;
  for (let x = 0; x < canvasWidth - elementWidth; x += gridSize) {
    for (let y = 0; y < canvasHeight - elementHeight; y += gridSize) {
      let canPlace = true;
      
      // Check against existing elements
      for (const existing of existingElements) {
        const existingWidth = existing.width || existing.size || existing.radius * 2 || 0;
        const existingHeight = existing.height || existing.size || existing.radius * 2 || 0;
        const existingRight = existing.x + existingWidth;
        const existingBottom = existing.y + existingHeight;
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
};
