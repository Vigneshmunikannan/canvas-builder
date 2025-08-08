import React from 'react';

export default function Toolbar({
  addElement,
  clearCanvas,
  undo,
  redo,
  canUndo,
  canRedo,
  exportPdf,
  isCanvasActive,
  isExporting
}) {
  return (
    <div className="toolbar">
      <button onClick={addElement}>Add Element</button>
      <button onClick={clearCanvas} disabled={!isCanvasActive}>Clear Canvas</button>
      <button onClick={undo} disabled={!canUndo}>Undo</button>
      <button onClick={redo} disabled={!canRedo}>Redo</button>
      <button onClick={exportPdf} disabled={!isCanvasActive || isExporting}>
        {isExporting ? 'Exporting...' : 'Export PDF'}
      </button>
    </div>
  );
}
