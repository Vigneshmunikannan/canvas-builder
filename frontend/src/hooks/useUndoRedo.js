import { useState, useRef } from 'react';

// Provides undo/redo state management for any value
export function useUndoRedo(initialState) {
  const [state, setState] = useState(initialState);
  const history = useRef([initialState]);
  const step = useRef(0);

  const set = (value) => {
    history.current = history.current.slice(0, step.current + 1);
    history.current.push(value);
    step.current++;
    setState(value);
  };

  const undo = () => {
    if (step.current > 0) {
      step.current--;
      setState(history.current[step.current]);
    }
  };

  const redo = () => {
    if (step.current < history.current.length - 1) {
      step.current++;
      setState(history.current[step.current]);
    }
  };

  const canUndo = step.current > 0;
  const canRedo = step.current < history.current.length - 1;

  return { state, set, undo, redo, canUndo, canRedo };
}
