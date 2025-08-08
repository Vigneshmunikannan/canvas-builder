import React, { useState, useEffect } from 'react';
import Toolbar from './components/Toolbar';
import CanvasBoard from './components/CanvasBoard';
import ElementControls from './components/ElementControls';
import Alert from './components/Alert';
import ImageUploader from './components/ImageUploader';
import { useUndoRedo } from './hooks/useUndoRedo';
import axios from 'axios';

import './App.css'; // Assuming you have some global styles
const BACKEND_URL = 'http://localhost:5000/api/canvas';

export default function App() {
  const [canvasSize, setCanvasSize] = useState({ width: 800, height: 600 });
  const [canvasActive, setCanvasActive] = useState(false);
  const [error, setError] = useState('');
  const [isExporting, setIsExporting] = useState(false);
  const [selectedElementId, setSelectedElementId] = useState(null);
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
    } catch (e) {
      setError(e.response?.data?.error || 'Failed to initialize canvas.');
    }
  };

  const addElement = () => {
    if (!canvasActive) {
      setError('Please initialize canvas first.');
      return;
    }
    setError('');

    // Example: add a rectangle with default properties and unique id
    const id = Date.now().toString();
    const newElement = {
      id,
      type: 'rectangle',
      x: 50,
      y: 50,
      width: 100,
      height: 60,
      color: '#008800',
    };
    const updatedElements = [...elements, newElement];
    setElements(updatedElements);
    postAddElement(newElement);
  };

  const postAddElement = async (element) => {
    try {
      await axios.post(`${BACKEND_URL}/add-element`, element);
    } catch (e) {
      setError(e.response?.data?.error || 'Failed to add element.');
    }
  };

  const updateElement = (updatedElement) => {
    const updatedElements = elements.map((el) => (el.id === updatedElement.id ? updatedElement : el));
    setElements(updatedElements);
    postAddElement(updatedElement);
  };

  const deleteElement = (id) => {
    const updatedElements = elements.filter((el) => el.id !== id);
    setElements(updatedElements);
    // On backend, we can't selectively delete, so reinit canvas and add remaining elements
    refreshBackendCanvas(updatedElements);
    setSelectedElementId(null);
  };

  const refreshBackendCanvas = async (elementsToAdd) => {
    try {
      await axios.post(`${BACKEND_URL}/init`, canvasSize);
      for (const el of elementsToAdd) {
        await axios.post(`${BACKEND_URL}/add-element`, el);
      }
    } catch (e) {
      setError('Failed to refresh canvas on backend.');
    }
  };

  const clearCanvas = async () => {
    if (!canvasActive) return;
    if (!window.confirm('Clear canvas and start fresh?')) return;
    setError('');
    try {
      await axios.post(`${BACKEND_URL}/init`, canvasSize);
      setElements([]);
      setSelectedElementId(null);
    } catch (e) {
      setError('Failed to clear canvas.');
    }
  };

  const exportPdf = async () => {
    if (!canvasActive) {
      setError('No active canvas to export.');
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
      // After export canvas is cleared on backend so clear frontend too
      setCanvasActive(false);
      setElements([]);
      setSelectedElementId(null);
    } catch (e) {
      setError('Export failed.');
    } finally {
      setIsExporting(false);
    }
  };

  // Upload image handler
  const handleImageUpload = (img) => {
    if (!canvasActive) {
      setError('Initialize canvas first before adding images.');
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

  useEffect(() => {
    if (selectedElement && selectedElement.id !== selectedElementId) {
      setSelectedElementId(selectedElement.id);
    }
  }, [elements]);

  return (
    <div className="app-container">
      <h1>Canvas Builder with PDF Export</h1>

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
      />

      <ImageUploader onUpload={handleImageUpload} disabled={!canvasActive} />

      <div className="workspace">
        {canvasActive ? (
          <CanvasBoard
            elements={elements}
            setElements={setElements}
            width={canvasSize.width}
            height={canvasSize.height}
            selectedElementId={selectedElementId}
            setSelectedElementId={setSelectedElementId}
          />
        ) : (
          <p>Please initialize canvas to start drawing.</p>
        )}

        <ElementControls
          selectedElement={selectedElement}
          updateElement={updateElement}
          deleteElement={deleteElement}
        />
      </div>

      <Alert message={error} type="error" />
    </div>
  );
}
