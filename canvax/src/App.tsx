import React, { useState } from 'react';
import WelcomeScreen from './components/WelcomeScreen';
import Navbar from './components/Navbar';
import Sidebar from './components/Sidebar';
import Workspace from './components/Workspace';
import type { Layer, CanvasSize } from './types';

const App: React.FC = () => {
  const [screen, setScreen] = useState<'welcome' | 'editor'>('welcome');
  const [canvasSize, setCanvasSize] = useState<CanvasSize>({ width: 0, height: 0 });
  const [layers, setLayers] = useState<Layer[]>([]);
  const [selectedIndex, setSelectedIndex] = useState<number>(-1);
  const [zoom, setZoom] = useState<number>(1);
  const [panOffset, setPanOffset] = useState({ x: 0, y: 0 });
  const [tool, setTool] = useState<'select' | 'hand'>('select');

  const initCanvas = (w: number, h: number) => {
    setCanvasSize({ width: w, height: h });
    setScreen('editor');

    // Fit to view
    const containerW = window.innerWidth - 320; // 320 is sidebar width
    const containerH = window.innerHeight - 56; // 56 is navbar height
    const padding = 80;
    const availableW = containerW - padding;
    const availableH = containerH - padding;
    const scale = Math.min(availableW / w, availableH / h, 1);

    const offsetX = (containerW - w * scale) / 2;
    const offsetY = (containerH - h * scale) / 2;

    setZoom(scale);
    setPanOffset({ x: offsetX, y: offsetY });
  };

  const handleReset = () => {
    if (confirm("Mulai proyek baru?")) {
      window.location.reload();
    }
  };

  const handleExport = () => {
    const temp = document.createElement('canvas');
    temp.width = canvasSize.width;
    temp.height = canvasSize.height;
    const tCtx = temp.getContext('2d');
    if (!tCtx) return;

    tCtx.fillStyle = 'white';
    tCtx.fillRect(0, 0, temp.width, temp.height);

    layers.forEach(l => {
      if (l.visible) {
        tCtx.save();
        tCtx.translate(l.x, l.y);
        tCtx.rotate(l.rotation);
        if (l.isBeautified) tCtx.filter = "contrast(1.1) brightness(1.1) saturate(1.2)";
        tCtx.drawImage(l.img, -l.w / 2, -l.h / 2, l.w, l.h);
        tCtx.restore();
      }
    });

    const link = document.createElement('a');
    link.download = 'canvax-design.png';
    link.href = temp.toDataURL();
    link.click();
  };

  const handleDeleteLayer = () => {
    if (selectedIndex !== -1) {
      setLayers(prev => prev.filter((_, i) => i !== selectedIndex));
      setSelectedIndex(-1);
    }
  };

  const handleClearCanvas = () => {
    if (confirm("Hapus semua layer?")) {
      setLayers([]);
      setSelectedIndex(-1);
    }
  };

  const handleToggleVisibility = (idx: number, e: React.MouseEvent) => {
    e.stopPropagation();
    setLayers(prev => prev.map((l, i) => i === idx ? { ...l, visible: !l.visible } : l));
  };

  const moveLayerUp = (idx: number) => {
    if (idx >= layers.length - 1) return;
    setLayers(prev => {
      const newLayers = [...prev];
      [newLayers[idx], newLayers[idx + 1]] = [newLayers[idx + 1], newLayers[idx]];
      return newLayers;
    });
    setSelectedIndex(idx + 1);
  };

  const moveLayerDown = (idx: number) => {
    if (idx <= 0) return;
    setLayers(prev => {
      const newLayers = [...prev];
      [newLayers[idx], newLayers[idx - 1]] = [newLayers[idx - 1], newLayers[idx]];
      return newLayers;
    });
    setSelectedIndex(idx - 1);
  };

  const moveLayerToFront = (idx: number) => {
    if (idx >= layers.length - 1) return;
    setLayers(prev => {
      const newLayers = [...prev];
      const layer = newLayers.splice(idx, 1)[0];
      newLayers.push(layer);
      return newLayers;
    });
    setSelectedIndex(layers.length - 1);
  };

  const moveLayerToBack = (idx: number) => {
    if (idx <= 0) return;
    setLayers(prev => {
      const newLayers = [...prev];
      const layer = newLayers.splice(idx, 1)[0];
      newLayers.unshift(layer);
      return newLayers;
    });
    setSelectedIndex(0);
  };

  if (screen === 'welcome') {
    return <WelcomeScreen onInitCanvas={initCanvas} />;
  }

  return (
    <div className="w-screen h-screen flex flex-col bg-white text-gray-800 font-sans overflow-hidden">
      <Navbar
        zoom={zoom}
        onReset={handleReset}
        onExport={handleExport}
        onDeleteLayer={handleDeleteLayer}
        onClearCanvas={handleClearCanvas}
      />
      <main className="flex-1 flex overflow-hidden">
        <Workspace
          layers={layers}
          selectedIndex={selectedIndex}
          setSelectedIndex={setSelectedIndex}
          setLayers={setLayers}
          zoom={zoom}
          setZoom={setZoom}
          canvasWidth={canvasSize.width}
          canvasHeight={canvasSize.height}
          panOffset={panOffset}
          setPanOffset={setPanOffset}
          tool={tool}
          setTool={setTool}
        />
        <Sidebar
          selectedLayer={selectedIndex !== -1 ? layers[selectedIndex] : null}
          layers={layers}
          onSelectLayer={setSelectedIndex}
          onToggleVisibility={handleToggleVisibility}
          onMoveUp={moveLayerUp}
          onMoveDown={moveLayerDown}
          onMoveToFront={moveLayerToFront}
          onMoveToBack={moveLayerToBack}
          canvasWidth={canvasSize.width}
          canvasHeight={canvasSize.height}
        />
      </main>
    </div>
  );
};

export default App;
