import React, { useRef } from 'react';
import type { Layer } from '../types';
import { useZoom } from '../hooks/useZoom';
import { useClipboardPaste } from '../hooks/useClipboardPaste';
import { useCanvasRendering } from '../hooks/useCanvasRendering';
import { useWorkspaceInteractions } from '../hooks/useWorkspaceInteractions';

interface WorkspaceProps {
    layers: Layer[];
    selectedIndex: number;
    setSelectedIndex: (index: number) => void;
    setLayers: React.Dispatch<React.SetStateAction<Layer[]>>;
    zoom: number;
    setZoom: (zoom: number) => void;
    canvasWidth: number;
    canvasHeight: number;
    panOffset: { x: number; y: number };
    setPanOffset: React.Dispatch<React.SetStateAction<{ x: number; y: number }>>;
    tool: 'select' | 'hand';
    setTool: (tool: 'select' | 'hand') => void;
}

const Workspace: React.FC<WorkspaceProps> = ({
    layers,
    selectedIndex,
    setSelectedIndex,
    setLayers,
    zoom,
    setZoom,
    canvasWidth,
    canvasHeight,
    panOffset,
    setPanOffset,
    tool,
    setTool
}) => {
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const workspaceRef = useRef<HTMLDivElement>(null);

    // Custom Hooks
    useZoom(zoom, setZoom, workspaceRef, panOffset, setPanOffset);

    useClipboardPaste(
        canvasWidth,
        canvasHeight,
        layers.length,
        setLayers,
        setSelectedIndex
    );

    const { currentAction, handleMouseDown } = useWorkspaceInteractions(
        canvasRef,
        layers,
        setLayers,
        selectedIndex,
        setSelectedIndex,
        zoom,
        canvasWidth,
        canvasHeight,
        panOffset,
        setPanOffset,
        tool
    );

    useCanvasRendering(
        canvasRef,
        layers,
        selectedIndex,
        zoom,
        currentAction,
        canvasWidth,
        canvasHeight,
        panOffset
    );

    React.useEffect(() => {
        const handleKeyDown = (e: KeyboardEvent) => {
            if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
            if (e.repeat) return; // Prevent repeat on hold
            if (e.key.toLowerCase() === 'v') setTool('select');
            if (e.key.toLowerCase() === 'h') setTool('hand');
        };

        const handleKeyUp = (e: KeyboardEvent) => {
            if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
            if (e.key.toLowerCase() === 'h') setTool('select');
        };

        window.addEventListener('keydown', handleKeyDown);
        window.addEventListener('keyup', handleKeyUp);
        return () => {
            window.removeEventListener('keydown', handleKeyDown);
            window.removeEventListener('keyup', handleKeyUp);
        };
    }, [setTool]);

    return (
        <section
            ref={workspaceRef}
            className={`flex-1 relative workspace-container overflow-hidden no-scrollbar ${tool === 'hand' ? 'cursor-grab active:cursor-grabbing' : ''}`}
        >
            {/* Tool Toggle */}
            <div className="absolute top-6 left-1/2 -translate-x-1/2 bg-white/80 backdrop-blur-md border border-gray-100 shadow-xl rounded-2xl p-1.5 flex gap-1 z-20">
                <button
                    onClick={() => setTool('select')}
                    className={`p-2.5 rounded-xl transition-all ${tool === 'select' ? 'bg-blue-600 text-white shadow-lg shadow-blue-200' : 'text-gray-400 hover:bg-gray-50'}`}
                    title="Select Tool (V)"
                >
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                        <path d="M3 3l7.07 16.97 2.51-7.39 7.39-2.51L3 3z" /><path d="M13 13l6 6" />
                    </svg>
                </button>
                <button
                    onClick={() => setTool('hand')}
                    className={`p-2.5 rounded-xl transition-all ${tool === 'hand' ? 'bg-blue-600 text-white shadow-lg shadow-blue-200' : 'text-gray-400 hover:bg-gray-50'}`}
                    title="Hand Tool (H)"
                >
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                        <path d="M18 11V6a2 2 0 00-2-2v0a2 2 0 00-2 2v5m-4-3V7a2 2 0 00-2-2v0a2 2 0 00-2 2v10a4 4 0 004 4h1a5 5 0 005-5v-5" />
                    </svg>
                </button>
            </div>

            <div style={{ transform: `translate(${panOffset.x}px, ${panOffset.y}px) scale(${zoom})`, transformOrigin: '0 0' }}>
                <canvas
                    ref={canvasRef}
                    width={canvasWidth}
                    height={canvasHeight}
                    onMouseDown={handleMouseDown}
                />
            </div>
        </section>
    );
};

export default Workspace;
