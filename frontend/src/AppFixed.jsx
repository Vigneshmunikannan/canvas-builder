import React, { useState } from 'react';
import EnhancedToolbar from './components/EnhancedToolbar';
import EnhancedCanvasBoard from './components/EnhancedCanvasBoard';
import EnhancedElementControls from './components/EnhancedElementControls';
import ToastNotification from './components/ToastNotification';
import ImageUploader from './components/ImageUploader';
import { useUndoRedo } from './hooks/useUndoRedo';
import axios from 'axios';
import './App.css';

const BACKEND_URL = 'http://localhost:5000/api/canvas';

export default function AppFixed() {
  const [canvasSize, setCanvasSize] = useState({ width: 800, height: 600 });
  const [canvasActive, setCanvasActive] = useState(false);
  const [error, setError] = useState('');
  const [isExporting, setIsExporting] = useState(false);
  const [selectedElementId, setSelectedElementId] = useState(null);
  const [toastMessage, setToastMessage] = useState('');
  
  const {
    state: elements,
    set: setElements,
    undo,
    redo,
    canUndo,
    canRedo,
  } = useUndoRedo([]);

  const selectedElement = elements.find((el) => el.id === selectedElementId);

  const createNewCanvas = async () => {
    try {
      if (canvasActive) {
        if (!window.confirm('Canvas already active. Init new canvas? This will clear current work.')) {
          return;
        }
      }
      setError('');
      await axios.post(`${BACKEND_URL}/init`, canvasSize);
      setCanvasActive(true);
      setElements([]);
      setSelectedElementId(null);
      setToastMessage('Canvas initialized successfully');
    } catch (e) {
      const errorMsg = e.response?.data?.error || 'Failed to initialize canvas.';
      setError(errorMsg);
      setToastMessage(errorMsg);
    }
  };

  const addShape = (shapeType) => {
    if (!canvasActive) {
      setToastMessage('Please initialize canvas first.');
      return;
    }

    const id = Date.now().toString();
    let newElement = {
      id,
      type: shapeType,
      color: '#008800',
    };

    switch (shapeType) {
      case 'rectangle':
      case 'image':
        newElement = { ...newElement, x: 50, y: 50, width: 100, height: 60 };
        break;
      case 'circle':
        newElement = { ...newElement, x: 100, y: 100, radius: 50 };
        break;
      case 'triangle':
      case 'diamond':
      case 'hexagon':
        newElement = { ...newElement, x: 100, y: 100, size: 80 };
        break;
      case 'ellipse':
        newElement = { ...newElement, x: 100, y: 100, rx: 50, ry: 30 };
        break;
      case 'text':
        newElement = { ...newElement, x: 50, y: 50, text: 'Hello World', fontSize: 16 };
        break;
    }

    setElements([...elements, newElement]);
    postAddElement(newElement);
  };

  const postAddElement = async (element) => {
    try {
      await axios.post(`${BACKEND_URL}/add-element`, element);
    } catch (e) {
      const errorMsg = e.response?.data?.error || 'Failed to add element.';
      setToastMessage(errorMsg);
    }
  };

  const updateElement = (updatedElement) => {
    const updatedElements = elements.map((el) => 
      el.id === updatedElement.id ? updatedElement : el
    );
    setElements(updatedElements);
    postUpdateElement(updatedElement);
  };

  const postUpdateElement = async (element) => {
    try {
      await axios.put(`${BACKEND_URL}/update-element/${element.id}`, element);
    } catch (e) {
      const errorMsg = e.response?.data?.error || 'Failed to update element.';
      setToastMessage(errorMsg);
    }
  };

  const deleteElement = (id) => {
    setElements(elements.filter((el) => el.id !== id));
    setSelectedElementId(null);
    setToastMessage('Element deleted');
  };

  const clearCanvas = async () => {
    if (!canvasActive) {
      setToastMessage('No active canvas to clear');
      return;
    }
    
    if (!window.confirm('Clear canvas and start fresh?')) return;
    
    try {
      // Re-initialize canvas on backend
      await axios.post(`${BACKEND_URL}/init`, canvasSize);
      
      // Clear frontend state
      setElements([]);
      setSelectedElementId(null);
      setToastMessage('Canvas cleared successfully');
    } catch (e) {
      const errorMsg = e.response?.data?.error || 'Failed to clear canvas.';
      setToastMessage(errorMsg);
    }
  };

  const exportPdf = async () => {
    if (!canvasActive) {
      setToastMessage('No active canvas to export.');
      return;
    }
    
    setIsExporting(true);
    try {
      const res = await axios.post(`${BACKEND_URL}/export-pdf`, null, {
        responseType: 'blob',
      });
      const url = window.URL.createObjectURL(new Blob([res.data], { type: 'application/pdf' }));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', 'canvas.pdf');
      document.body.appendChild(link);
      link.click();
      link.remove();
      
      setCanvasActive(false);
      setElements([]);
      setSelectedElementId(null);
      setToastMessage('PDF exported successfully');
    } catch (e) {
      const errorMsg = e.response?.data?.error || 'Export failed.';
      setToastMessage(errorMsg);
    } finally {
      setIsExporting(false);
    }
  };

  const handleImageUpload = (img) => {
    if (!canvasActive) {
      setToastMessage('Initialize canvas first before adding images.');
      return;
    }
    
    const id = Date.now().toString();
    const newImgElement = {
      id,
      type: 'image',
      x: 20,
      y: 20,
      width: 150,
      height: 100,
      src: img.src
    };
    setElements([...elements, newImgElement]);
    postAddElement(newImgElement);
  };

  return (
    <div className="app-container">
      <h1>Enhanced Canvas Builder with PDF Export</h1>

      <div className="canvas-settings">
        <label>
          Width:
          <input
            type="number"
            value={canvasSize.width}
            onChange={(e) => setCanvasSize({ ...canvasSize, width: parseInt(e.target.value) })}
            disabled={canvasActive}
            min={100}
            max={2000}
          />
        </label>
        <label>
          Height:
          <input
            type="number"
            value={canvasSize.height}
            onChange={(e) => setCanvasSize({ ...canvasSize, height: parseInt(e.target.value) })}
            disabled={canvasActive}
            min={100}
            max={2000}
          />
        </label>
        <button onClick={createNewCanvas} disabled={canvasActive}>Initialize Canvas</button>
      </div>

      <EnhancedToolbar
        clearCanvas={clearCanvas}
        undo={undo}
        redo={redo}
        canUndo={canUndo}
        canRedo={canRedo}
        exportPdf={exportPdf}
        isCanvasActive={canvasActive}
        isExporting={isExporting}
        addShape={addShape}
      />

      <ImageUploader onUpload={handleImageUpload} disabled={!canvasActive} />

      <div className="workspace">
        {canvasActive ? (
          <EnhancedCanvasBoard
            elements={elements}
            setElements={setElements}
            setSelectedElementId={setSelectedElementId}
          />
        ) : (
          <p>Please initialize canvas to start drawing.</p>
        )}

        <EnhancedElementControls
          selectedElement={selectedElement}
          updateElement={updateElement}
          deleteElement={deleteElement}
        />
      </div>

      <ToastNotification 
        message={toastMessage} 
        type="info" 
        duration={3000} 
        onClose={() => setToastMessage('')} 
      />
    </div>
  );
}
