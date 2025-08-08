import React, { useState, useEffect, useCallback } from 'react';
import { validateElement, DEFAULT_SIZE, DEFAULT_POSITION } from '../utils/validation';

const MIN_SIZE = 10;
const MAX_SIZE = 2000;

export default function EnhancedElementControls({ selectedElement, updateElement, deleteElement }) {
  const [localValues, setLocalValues] = useState({});
  const [errors, setErrors] = useState({});

  useEffect(() => {
    if (selectedElement) {
      setLocalValues(selectedElement);
      setErrors({});
    }
  }, [selectedElement]);

  const debounce = (func, wait) => {
    let timeout;
    return function executedFunction(...args) {
      const later = () => {
        clearTimeout(timeout);
        func(...args);
      };
      clearTimeout(timeout);
      timeout = setTimeout(later, wait);
    };
  };

  const validateAndUpdate = useCallback(
    debounce((field, value) => {
      if (!selectedElement) return;

      const newValues = { ...localValues, [field]: value };
      
      try {
        const validated = validateElement(newValues, 800, 600);
        updateElement(validated);
        setErrors({});
      } catch (error) {
        const defaultValues = {
          ...newValues,
          x: DEFAULT_POSITION.x,
          y: DEFAULT_POSITION.y,
          width: DEFAULT_SIZE.width,
          height: DEFAULT_SIZE.height
        };
        updateElement(defaultValues);
        setErrors({ [field]: 'Invalid value, using defaults' });
      }
    }, 500),
    [localValues, updateElement, selectedElement]
  );

  const handleFieldChange = (field, value) => {
    setLocalValues(prev => ({ ...prev, [field]: value }));
    validateAndUpdate(field, value);
  };

  const handleNumericChange = (field, value) => {
    const numValue = parseInt(value) || 0;
    handleFieldChange(field, numValue);
  };

  const handleColorChange = (field, value) => {
    handleFieldChange(field, value);
  };

  if (!selectedElement) return <div className="element-controls-placeholder">Select an element to edit</div>;

  return (
    <div className="element-controls">
      <h3>Edit Element</h3>
      
      <div className="control-group">
        <label>
          X Position:
          <input
            type="number"
            value={localValues.x || 0}
            onChange={(e) => handleNumericChange('x', e.target.value)}
            min="0"
            max="800"
          />
        </label>
      </div>

      <div className="control-group">
        <label>
          Y Position:
          <input
            type="number"
            value={localValues.y || 0}
            onChange={(e) => handleNumericChange('y', e.target.value)}
            min="0"
            max="600"
          />
        </label>
      </div>

      {(selectedElement.type === 'rectangle' || selectedElement.type === 'image') && (
        <>
          <div className="control-group">
            <label>
              Width:
              <input
                type="number"
                value={localValues.width || 0}
                onChange={(e) => handleNumericChange('width', e.target.value)}
                min={MIN_SIZE}
                max={MAX_SIZE}
              />
            </label>
          </div>

          <div className="control-group">
            <label>
              Height:
              <input
                type="number"
                value={localValues.height || 0}
                onChange={(e) => handleNumericChange('height', e.target.value)}
                min={MIN_SIZE}
                max={MAX_SIZE}
              />
            </label>
          </div>
        </>
      )}

      {selectedElement.type === 'circle' && (
        <div className="control-group">
          <label>
            Radius:
            <input
              type="number"
              value={localValues.radius || 0}
              onChange={(e) => handleNumericChange('radius', e.target.value)}
              min="5"
              max="300"
            />
          </label>
        </div>
      )}

      {selectedElement.type === 'text' && (
        <>
          <div className="control-group">
            <label>
              Text:
              <input
                type="text"
                value={localValues.text || ''}
                onChange={(e) => handleFieldChange('text', e.target.value)}
                maxLength="100"
              />
            </label>
          </div>

          <div className="control-group">
            <label>
              Font Size:
              <input
                type="number"
                value={localValues.fontSize || 16}
                onChange={(e) => handleNumericChange('fontSize', e.target.value)}
                min="8"
                max="72"
              />
            </label>
          </div>
        </>
      )}

      <div className="control-group">
        <label>
          Color:
          <input
            type="color"
            value={localValues.color || '#000000'}
            onChange={(e) => handleColorChange('color', e.target.value)}
          />
        </label>
      </div>

      <div className="control-group">
        <button 
          className="delete-button"
          onClick={() => deleteElement(selectedElement.id)}
        >
          Delete Element
        </button>
      </div>
    </div>
  );
}
