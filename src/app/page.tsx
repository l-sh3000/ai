'use client';

import { useState, useRef, useEffect } from 'react';

export default function CanvasPage() {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [tool, setTool] = useState<'brush' | 'eraser' | 'fill' | 'line' | 'rectangle' | 'circle'>('brush');
  const [brushSize, setBrushSize] = useState(5);
  const [brushColor, setBrushColor] = useState('#000000');
  const [fillColor, setFillColor] = useState('#ffffff');
  const [isDrawing, setIsDrawing] = useState(false);
  const [lastPoint, setLastPoint] = useState<{ x: number; y: number } | null>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const contextRef = useRef<CanvasRenderingContext2D | null>(null);

  // Initialize canvas
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    // Set initial canvas size based on window size
    const updateCanvasSize = () => {
      const container = canvas.parentElement;
      if (container) {
        canvas.width = container.clientWidth;
        canvas.height = container.clientHeight;
      }

      // Get 2D context and set initial properties
      const context = canvas.getContext('2d');
      if (context) {
        context.lineCap = 'round';
        context.lineJoin = 'round';
        context.strokeStyle = tool === 'eraser' ? '#ffffff' : brushColor;
        context.lineWidth = brushSize;
        contextRef.current = context;

        // Fill canvas with white background
        context.fillStyle = fillColor;
        context.fillRect(0, 0, canvas.width, canvas.height);
      }
    };

    updateCanvasSize();
    window.addEventListener('resize', updateCanvasSize);

    return () => {
      window.removeEventListener('resize', updateCanvasSize);
    };
  }, [brushColor, brushSize, fillColor, tool]);

  const startDrawing = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const { offsetX, offsetY } = e.nativeEvent;
    const context = contextRef.current;
    
    if (!context) return;

    if (tool === 'brush' || tool === 'eraser') {
      context.beginPath();
      context.moveTo(offsetX, offsetY);
      setIsDrawing(true);
      setLastPoint({ x: offsetX, y: offsetY });
    } else if (tool === 'line' || tool === 'rectangle' || tool === 'circle') {
      setIsDrawing(true);
      setLastPoint({ x: offsetX, y: offsetY });
    }
  };

  const draw = (e: React.MouseEvent<HTMLCanvasElement>) => {
    if (!isDrawing) return;

    const { offsetX, offsetY } = e.nativeEvent;
    const context = contextRef.current;
    
    if (!context) return;

    if (tool === 'brush' || tool === 'eraser') {
      context.strokeStyle = tool === 'eraser' ? '#ffffff' : brushColor;
      context.lineWidth = brushSize;
      context.lineTo(offsetX, offsetY);
      context.stroke();
    } else if (tool === 'line' || tool === 'rectangle' || tool === 'circle') {
      // For geometric shapes, we redraw the entire canvas to clear temporary shapes
      const canvas = canvasRef.current;
      if (!canvas) return;
      
      // Redraw the canvas to clear any previous temporary shapes
      const imageData = context.getImageData(0, 0, canvas.width, canvas.height);
      
      context.putImageData(imageData, 0, 0);
      context.strokeStyle = brushColor;
      context.lineWidth = brushSize;
      
      if (lastPoint) {
        if (tool === 'line') {
          context.beginPath();
          context.moveTo(lastPoint.x, lastPoint.y);
          context.lineTo(offsetX, offsetY);
          context.stroke();
        } else if (tool === 'rectangle') {
          const width = offsetX - lastPoint.x;
          const height = offsetY - lastPoint.y;
          context.strokeRect(lastPoint.x, lastPoint.y, width, height);
        } else if (tool === 'circle') {
          const radius = Math.sqrt(Math.pow(offsetX - lastPoint.x, 2) + Math.pow(offsetY - lastPoint.y, 2));
          context.beginPath();
          context.arc(lastPoint.x, lastPoint.y, radius, 0, Math.PI * 2);
          context.stroke();
        }
      }
    }
  };

  const stopDrawing = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const context = contextRef.current;
    if (!context || !lastPoint || !isDrawing) return;

    const { offsetX, offsetY } = e.nativeEvent;
    const canvas = canvasRef.current;
    if (!canvas) return;

    // Redraw the canvas to clear any temporary shapes
    const imageData = context.getImageData(0, 0, canvas.width, canvas.height);
    context.putImageData(imageData, 0, 0);

    if (tool === 'brush' || tool === 'eraser') {
      context.closePath();
    } else if (tool === 'line' || tool === 'rectangle' || tool === 'circle') {
      // Actually draw the shape on the canvas permanently
      context.strokeStyle = brushColor;
      context.lineWidth = brushSize;
      
      if (tool === 'line') {
        context.beginPath();
        context.moveTo(lastPoint.x, lastPoint.y);
        context.lineTo(offsetX, offsetY);
        context.stroke();
      } else if (tool === 'rectangle') {
        const width = offsetX - lastPoint.x;
        const height = offsetY - lastPoint.y;
        context.strokeRect(lastPoint.x, lastPoint.y, width, height);
      } else if (tool === 'circle') {
        const radius = Math.sqrt(Math.pow(offsetX - lastPoint.x, 2) + Math.pow(offsetY - lastPoint.y, 2));
        context.beginPath();
        context.arc(lastPoint.x, lastPoint.y, radius, 0, Math.PI * 2);
        context.stroke();
      }
    }

    setIsDrawing(false);
    setLastPoint(null);
  };

  const clearCanvas = () => {
    const canvas = canvasRef.current;
    const context = contextRef.current;
    if (canvas && context) {
      context.fillStyle = fillColor;
      context.fillRect(0, 0, canvas.width, canvas.height);
    }
  };

  const exportCanvas = (format: 'png' | 'jpeg' | 'webp') => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const link = document.createElement('a');
    link.download = `canvas.${format}`;
    link.href = canvas.toDataURL(`image/${format}`, format === 'jpeg' ? 0.9 : 1.0);
    link.click();
  };

  return (
    <div className="relative h-screen bg-white">
      {/* Top menu bar for mobile - hidden on desktop */}
      <div className="top-menu">
        <button 
          className="mobile-menu-btn button"
          onClick={() => setIsMenuOpen(!isMenuOpen)}
        >
          Menu
        </button>
        <h1 className="text-xl font-bold ml-4">AI Canvas</h1>
      </div>

      {/* Sidebar for desktop - hidden on mobile when closed */}
      <div className={`sidebar ${isMenuOpen ? 'open' : ''}`}>
        <h2 className="text-lg font-semibold mb-4">Tools</h2>
        
        <div className="tool-options mb-6">
          <label className="block mb-2">Tool:</label>
          <div className="tool-buttons flex flex-wrap gap-2">
            {(['brush', 'eraser', 'line', 'rectangle', 'circle'] as const).map((t) => (
              <button
                key={t}
                className={`button ${tool === t ? 'active' : ''}`}
                onClick={() => setTool(t)}
              >
                {t.charAt(0).toUpperCase() + t.slice(1)}
              </button>
            ))}
          </div>
        </div>

        <div className="brush-options mb-6">
          <label className="block mb-2">Brush Size: {brushSize}px</label>
          <input
            type="range"
            min="1"
            max="50"
            value={brushSize}
            onChange={(e) => setBrushSize(parseInt(e.target.value))}
            className="slider w-full"
          />
        </div>

        <div className="color-options mb-6">
          <div className="flex gap-3 mb-2">
            <div>
              <label className="block mb-1">Stroke Color</label>
              <input
                type="color"
                value={brushColor}
                onChange={(e) => setBrushColor(e.target.value)}
                className="w-10 h-10 border border-gray rounded"
              />
            </div>
          </div>
        </div>

        <div className="actions mb-6">
          <button 
            className="button block w-full mb-2"
            onClick={clearCanvas}
          >
            Clear Canvas
          </button>
          
          <div className="export-buttons flex flex-wrap gap-2">
            <button 
              className="button secondary"
              onClick={() => exportCanvas('png')}
            >
              Export PNG
            </button>
            <button 
              className="button secondary"
              onClick={() => exportCanvas('jpeg')}
            >
              Export JPEG
            </button>
            <button 
              className="button secondary"
              onClick={() => exportCanvas('webp')}
            >
              Export WebP
            </button>
          </div>
        </div>
      </div>

      {/* Canvas area */}
      <div className="canvas-container">
        <canvas
          ref={canvasRef}
          onMouseDown={startDrawing}
          onMouseMove={draw}
          onMouseUp={stopDrawing}
          onMouseLeave={stopDrawing}
          className="absolute bg-white"
        />
      </div>
    </div>
  );
}
