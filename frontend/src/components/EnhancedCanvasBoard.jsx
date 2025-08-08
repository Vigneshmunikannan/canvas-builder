import React, { useRef, useEffect, useState } from 'react';

export default function EnhancedCanvasBoard({ elements, setElements, setSelectedElementId }) {
  const canvasRef = useRef(null);
  const [draggingId, setDraggingId] = useState(null);
  const [dragOffset, setDragOffset] = useState({ x: 0, y: 0 });
  const [canvasSize, setCanvasSize] = useState({ width: 800, height: 600 });

  useEffect(() => {
    // Responsive canvas sizing
    const updateCanvasSize = () => {
      const container = canvasRef.current?.parentElement;
      if (container) {
        const newWidth = Math.min(800, container.clientWidth - 40);
        const newHeight = Math.min(600, container.clientHeight - 40);
        setCanvasSize({ width: newWidth, height: newHeight });
      }
    };

    updateCanvasSize();
    window.addEventListener('resize', updateCanvasSize);
    return () => window.removeEventListener('resize', updateCanvasSize);
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    ctx.clearRect(0, 0, canvasSize.width, canvasSize.height);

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
        case 'triangle':
          ctx.fillStyle = el.color;
          ctx.beginPath();
          ctx.moveTo(el.x, el.y);
          ctx.lineTo(el.x + el.size, el.y);
          ctx.lineTo(el.x + el.size/2, el.y - el.size);
          ctx.closePath();
          ctx.fill();
          break;
        case 'ellipse':
          ctx.fillStyle = el.color;
          ctx.beginPath();
          ctx.ellipse(el.x, el.y, el.rx, el.ry, 0, 0, 2 * Math.PI);
          ctx.fill();
          break;
        case 'diamond':
          ctx.fillStyle = el.color;
          ctx.beginPath();
          ctx.moveTo(el.x + el.size/2, el.y);
          ctx.lineTo(el.x + el.size, el.y + el.size/2);
          ctx.lineTo(el.x + el.size/2, el.y + el.size);
          ctx.lineTo(el.x, el.y + el.size/2);
          ctx.closePath();
          ctx.fill();
          break;
        case 'hexagon':
          ctx.fillStyle = el.color;
          ctx.beginPath();
          const size = el.size;
          for (let i = 0; i < 6; i++) {
            const angle = (i * Math.PI) / 3;
            const x = el.x + size * Math.cos(angle);
            const y = el.y + size * Math.sin(angle);
            if (i === 0) ctx.moveTo(x, y);
            else ctx.lineTo(x, y);
          }
          ctx.closePath();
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
  }, [elements, canvasSize]);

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
        case 'triangle':
          if (
            pos.x >= el.x &&
            pos.x <= el.x + el.size &&
            pos.y >= el.y - el.size &&
            pos.y <= el.y
          ) {
            return el;
          }
          break;
        case 'ellipse':
          const edx = (pos.x - el.x) / el.rx;
          const edy = (pos.y - el.y) / el.ry;
          if (edx * edx + edy * edy <= 1) {
            return el;
          }
          break;
        case 'diamond':
          const ddx = Math.abs(pos.x - (el.x + el.size/2));
          const ddy = Math.abs(pos.y - (el.y + el.size/2));
          if (ddx + ddy <= el.size/2) {
            return el;
          }
          break;
        case 'hexagon':
          const dhx = Math.abs(pos.x - (el.x + el.size/2));
          const dhy = Math.abs(pos.y - (el.y + el.size/2));
          if (dhx + dhy <= el.size/2) {
            return el;
          }
          break;
        case 'text':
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
      width={canvasSize.width}
      height={canvasSize.height}
      className="canvas-board"
      onMouseDown={onMouseDown}
      onMouseMove={onMouseMove}
      onMouseUp={onMouseUp}
      style={{ maxWidth: '100%', height: 'auto' }}
    />
  );
}
