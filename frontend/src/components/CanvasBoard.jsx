import React, { useRef, useEffect, useState } from 'react';

export default function CanvasBoard({ elements, setElements, width, height, selectedElementId, setSelectedElementId }) {
  const canvasRef = useRef(null);
  const [draggingId, setDraggingId] = useState(null);
  const [dragOffset, setDragOffset] = useState({ x: 0, y: 0 });

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    ctx.clearRect(0, 0, width, height);

    elements.forEach(el => {
      switch (el.type) {
        case 'rectangle':
          ctx.fillStyle = el.color;
          ctx.fillRect(el.x, el.y, el.width, el.height);
          break;
        case 'circle':
          ctx.fillStyle = el.color;
          ctx.beginPath();
          ctx.arc(el.x, el.y, el.radius, 0, 2 * Math.PI);
          ctx.fill();
          break;
        case 'text':
          ctx.fillStyle = el.color;
          ctx.font = `${el.fontSize}px sans-serif`;
          ctx.fillText(el.text, el.x, el.y);
          break;
        case 'image':
          const img = new Image();
          img.src = el.src;
          img.onload = () => {
            const ctx = canvasRef.current.getContext('2d');
            ctx.drawImage(img, el.x, el.y, el.width, el.height);
          };
          break;
      }
    });
  }, [elements, width, height]);

  function getMousePos(evt) {
    const rect = canvasRef.current.getBoundingClientRect();
    return {
      x: evt.clientX - rect.left,
      y: evt.clientY - rect.top
    };
  }

  function findElementAtPos(pos) {
    for (let i = elements.length - 1; i >= 0; i--) {
      const el = elements[i];
      switch (el.type) {
        case 'rectangle':
          if (
            pos.x >= el.x &&
            pos.x <= el.x + el.width &&
            pos.y >= el.y &&
            pos.y <= el.y + el.height
          ) {
            return el;
          }
          break;
        case 'circle':
          const dx = pos.x - el.x;
          const dy = pos.y - el.y;
          if (Math.sqrt(dx * dx + dy * dy) <= el.radius) {
            return el;
          }
          break;
        case 'text':
          // Approximate bounding box for text
          if (
            pos.x >= el.x &&
            pos.x <= el.x + el.text.length * (el.fontSize / 1.5) &&
            pos.y >= el.y - el.fontSize &&
            pos.y <= el.y
          ) {
            return el;
          }
          break;
        case 'image':
          if (
            pos.x >= el.x &&
            pos.x <= el.x + el.width &&
            pos.y >= el.y &&
            pos.y <= el.y + el.height
          ) {
            return el;
          }
          break;
      }
    }
    return null;
  }

  const onMouseDown = (e) => {
    const pos = getMousePos(e);
    const el = findElementAtPos(pos);
    if (el) {
      setSelectedElementId(el.id);
      setDraggingId(el.id);
      setDragOffset({ x: pos.x - el.x, y: pos.y - el.y });
    } else {
      setSelectedElementId(null);
    }
  };

  const onMouseMove = (e) => {
    if (!draggingId) return;
    const pos = getMousePos(e);
    setElements((els) =>
      els.map((el) =>
        el.id === draggingId
          ? { ...el, x: pos.x - dragOffset.x, y: pos.y - dragOffset.y }
          : el
      )
    );
  };

  const onMouseUp = () => {
    setDraggingId(null);
  };

  return (
    <canvas
      ref={canvasRef}
      width={width}
      height={height}
      className="canvas-board"
      onMouseDown={onMouseDown}
      onMouseMove={onMouseMove}
      onMouseUp={onMouseUp}
    />
  );
}
