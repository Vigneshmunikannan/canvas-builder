import React, { useState, useEffect } from 'react';
import Toolbar from './components/Toolbar';
import EnhancedCanvasBoard from './components/EnhancedCanvasBoard';
import EnhancedElementControls from './components/EnhancedElementControls';
import ToastNotification from './components/ToastNotification';
import ImageUploader from './components/ImageUploader';
import { useUndoRedo } from './hooks/useUndoRedo';
import axios from 'axios';
import './App.css';

const BACKEND_URL = 'http://localhost:5000/api/canvas';

export default function AppEnhanced() {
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
      const res = await axios.post(`${BACKEND_URL}/init`, canvasSize);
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

  const addElement = (type) => {
    if (!canvasActive) {
      setError('Please initialize canvas first.');
      setToastMessage('Please initialize canvas first.');
      return;
    }
    setError('');

    const id = Date.now().toString();
    let newElement = {
      id,
      type,
      color: '#008800',
    };

    // Set default properties based on type
    switch (type) {
      case 'rectangle':
      case 'image':
        newElement = {
          ...newElement,
          x: 50,
          y: 50,
          width: 100,
          height: 60,
        };
        break;
      case 'circle':
        newElement = {
          ...newElement,
          x: 100,
          y: 100,
          radius: 50,
        };
        break;
      case 'triangle':
      case 'diamond':
      case 'hexagon':
        newElement = {
          ...newElement,
          x: 100,
          y: 100,
          size: 80,
        };
        break;
      case 'ellipse':
        newElement = {
          ...newElement,
          x: 100,
          y: 100,
          rx: 50,
          ry: 30,
        };
        break;
      case 'text':
        newElement = {
          ...newElement,
          x: 50,
          y: 50,
          text: 'Hello World',
          fontSize: 16,
        };
        break;
    }

    const updatedElements = [...elements, newElement];
    setElements(updatedElements);
    postAddElement(newElement);
  };

  const postAddElement = async (element) => {
    try {
      await axios.post(`${BACKEND_URL}/add-element`, element);
      setToastMessage('Element added successfully');
    } catch (e) {
      const errorMsg = e.response?.data?.error || 'Failed to add element.';
      setError(errorMsg);
      setToastMessage(errorMsg);
    }
  };

  const updateElement = (updatedElement) => {
    const updatedElements = elements.map((el) => (el.id === updatedElement.id ? updatedElement : el));
    setElements(updatedElements);
    postUpdateElement(updatedElement);
  };

  const postUpdateElement = async (element) => {
    try {
      await axios.put(`${BACKEND_URL}/update-element/${element.id}`, element);
    } catch (e) {
      const errorMsg = e.response?.data?.error || 'Failed to update element.';
      setError(errorMsg);
      setToastMessage(errorMsg);
    }
  };

  const deleteElement = (id) => {
    const updatedElements = elements.filter((el) => el.id !== id);
    setElements(updatedElements);
    setSelectedElementId(null);
    setToastMessage('Element deleted');
  };

  const clearCanvas = async () => {
    if (!canvasActive) return;
    if (!window.confirm('Clear canvas and start fresh?')) return;
    setError('');
    try {
      await axios.post(`${BACKEND_URL}/init`, canvasSize);
      setElements([]);
      setSelectedElementId(null);
      setToastMessage('Canvas cleared');
    } catch (e) {
      const errorMsg = e.response?.data?.error || 'Failed to clear canvas.';
      setError(errorMsg);
      setToastMessage(errorMsg);
    }
  };

  const exportPdf = async () => {
    if (!canvasActive) {
      setError('No active canvas to export.');
      setToastMessage('No active canvas to export.');
      return;
    }
    setError('');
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
      setError(errorMsg);
      setToastMessage(errorMsg);
    } finally {
      setIsExporting(false);
    }
  };

  const handleImageUpload = (img) => {
    if (!canvasActive) {
      setError('Initialize canvas first before adding images.');
      setToastMessage('Initialize canvas first before adding images.');
      return;
    }
    setError('');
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
    const updatedElements = [...elements, newImgElement];
    setElements(updatedElements);
    postAddElement(newImgElement);
  };

  const addShape = (shapeType) => {
    addElement(shapeType);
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

      <Toolbar
        addElement={addElement}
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
