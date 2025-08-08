import React from 'react';
import './Toolbar.css';

export default function EnhancedToolbar({
  clearCanvas,
  undo,
  redo,
  canUndo,
  canRedo,
  exportPdf,
  isCanvasActive,
  isExporting,
  addShape,
}) {
  const shapes = [
    { type: 'rectangle', label: 'Rectangle', icon: '□' },
    { type: 'circle', label: 'Circle', icon: '○' },
    { type: 'triangle', label: 'Triangle', icon: '△' },
    { type: 'ellipse', label: 'Ellipse', icon: '⬭' },
    { type: 'diamond', label: 'Diamond', icon: '♦' },
    { type: 'hexagon', label: 'Hexagon', icon: '⬡' },
    { type: 'text', label: 'Text', icon: 'T' },
  ];

  return (
    <div className="toolbar">
      <div className="toolbar-section">
        <h4>Add Shapes</h4>
        <div className="shape-buttons">
          {shapes.map((shape) => (
            <button
              key={shape.type}
              onClick={() => addShape(shape.type)}
              disabled={!isCanvasActive}
              title={shape.label}
              className="shape-button"
            >
              <span className="shape-icon">{shape.icon}</span>
              <span className="shape-label">{shape.label}</span>
            </button>
          ))}
        </div>
      </div>

      <div className="toolbar-section">
        <h4>Actions</h4>
        <button onClick={undo} disabled={!canUndo || !isCanvasActive}>
          Undo
        </button>
        <button onClick={redo} disabled={!canRedo || !isCanvasActive}>
          Redo
        </button>
        <button onClick={clearCanvas} disabled={!isCanvasActive}>
          Clear
        </button>
        <button onClick={exportPdf} disabled={!isCanvasActive || isExporting}>
          {isExporting ? 'Exporting...' : 'Export PDF'}
        </button>
      </div>
    </div>
  );
}
