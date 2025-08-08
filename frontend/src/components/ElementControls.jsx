import React, { useState, useEffect } from 'react';

export default function ElementControls({ selectedElement, updateElement, deleteElement }) {
  const [localValues, setLocalValues] = useState({});

  useEffect(() => {
    setLocalValues(selectedElement || {});
  }, [selectedElement]);

  if (!selectedElement) return <div>Select an element to edit</div>;

  const updateField = (field, value) => {
    setLocalValues((vals) => ({ ...vals, [field]: value }));
    updateElement({ ...localValues, [field]: value });
  };

  return (
    <div className="element-controls">
      <h3>Edit Element</h3>
      <button onClick={() => deleteElement(localValues.id)}>Delete</button>
      {selectedElement.type === 'rectangle' && (
        <>
          <label>X: <input type="number" value={localValues.x} onChange={(e) => updateField('x', parseInt(e.target.value))} /></label>
          <label>Y: <input type="number" value={localValues.y} onChange={(e) => updateField('y', parseInt(e.target.value))} /></label>
          <label>Width: <input type="number" value={localValues.width} onChange={(e) => updateField('width', parseInt(e.target.value))} /></label>
          <label>Height: <input type="number" value={localValues.height} onChange={(e) => updateField('height', parseInt(e.target.value))} /></label>
          <label>Color: <input type="color" value={localValues.color} onChange={(e) => updateField('color', e.target.value)} /></label>
        </>
      )}
      {selectedElement.type === 'circle' && (
        <>
          <label>X: <input type="number" value={localValues.x} onChange={(e) => updateField('x', parseInt(e.target.value))} /></label>
          <label>Y: <input type="number" value={localValues.y} onChange={(e) => updateField('y', parseInt(e.target.value))} /></label>
          <label>Radius: <input type="number" value={localValues.radius} onChange={(e) => updateField('radius', parseInt(e.target.value))} /></label>
          <label>Color: <input type="color" value={localValues.color} onChange={(e) => updateField('color', e.target.value)} /></label>
        </>
      )}
      {selectedElement.type === 'text' && (
        <>
          <label>X: <input type="number" value={localValues.x} onChange={(e) => updateField('x', parseInt(e.target.value))} /></label>
          <label>Y: <input type="number" value={localValues.y} onChange={(e) => updateField('y', parseInt(e.target.value))} /></label>
          <label>Text: <input type="text" value={localValues.text} onChange={(e) => updateField('text', e.target.value)} /></label>
          <label>Font Size: <input type="number" value={localValues.fontSize} onChange={(e) => updateField('fontSize', parseInt(e.target.value))} /></label>
          <label>Color: <input type="color" value={localValues.color} onChange={(e) => updateField('color', e.target.value)} /></label>
        </>
      )}
      {selectedElement.type === 'image' && (
        <>
          <label>X: <input type="number" value={localValues.x} onChange={(e) => updateField('x', parseInt(e.target.value))} /></label>
          <label>Y: <input type="number" value={localValues.y} onChange={(e) => updateField('y', parseInt(e.target.value))} /></label>
          <label>Width: <input type="number" value={localValues.width} onChange={(e) => updateField('width', parseInt(e.target.value))} /></label>
          <label>Height: <input type="number" value={localValues.height} onChange={(e) => updateField('height', parseInt(e.target.value))} /></label>
        </>
      )}
    </div>
  );
}
