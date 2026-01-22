import { useState, useCallback, useEffect, useRef, type RefObject } from 'react';
import type { Layer, Action } from '../types';
import {
    HANDLE_SIZE,
    SNAP_THRESHOLD,
    worldToLocal,
    handleBeautify
} from '../utils/canvasHelpers';

export const useWorkspaceInteractions = (
    canvasRef: RefObject<HTMLCanvasElement | null>,
    layers: Layer[],
    setLayers: React.Dispatch<React.SetStateAction<Layer[]>>,
    selectedIndex: number,
    setSelectedIndex: (index: number) => void,
    zoom: number,
    canvasWidth: number,
    canvasHeight: number,
    panOffset: { x: number; y: number },
    setPanOffset: React.Dispatch<React.SetStateAction<{ x: number; y: number }>>,
    tool: 'select' | 'hand'
) => {
    const [currentAction, setCurrentAction] = useState<Action>(null);
    const dragStateRef = useRef({
        offsetX: 0,
        offsetY: 0,
        startAngle: 0,
        startW: 0,
        startH: 0,
        startX: 0,
        startY: 0,
        startPanX: 0,
        startPanY: 0
    });

    const panOffsetRef = useRef(panOffset);
    useEffect(() => { panOffsetRef.current = panOffset; }, [panOffset]);

    const getMousePos = useCallback((e: MouseEvent | React.MouseEvent | Touch) => {
        if (!canvasRef.current) return { x: 0, y: 0 };
        const rect = canvasRef.current.getBoundingClientRect();
        return {
            x: (e.clientX - rect.left) / zoom,
            y: (e.clientY - rect.top) / zoom
        };
    }, [zoom, canvasRef]);

    const handleMouseDown = (e: React.MouseEvent) => {
        if (tool === 'hand') {
            setCurrentAction('pan');
            dragStateRef.current = {
                ...dragStateRef.current,
                startX: e.clientX,
                startY: e.clientY,
                startPanX: panOffsetRef.current.x,
                startPanY: panOffsetRef.current.y
            };
            return;
        }

        const { x, y } = getMousePos(e);

        if (selectedIndex !== -1) {
            const l = layers[selectedIndex];
            if (l.btnHitArea) {
                const b = l.btnHitArea;
                if (x >= b.x - b.w / 2 && x <= b.x + b.w / 2 && y >= b.y - b.h / 2 && y <= b.y + b.h / 2) {
                    handleBeautify(l, layers);
                    return;
                }
            }

            const local = worldToLocal(x, y, l);
            const scaleTolerance = (HANDLE_SIZE * 1.5) / zoom;
            const corners = [
                { x: -l.w / 2, y: -l.h / 2 }, { x: l.w / 2, y: -l.h / 2 },
                { x: -l.w / 2, y: l.h / 2 }, { x: l.w / 2, y: l.h / 2 }
            ];
            for (let corner of corners) {
                const dist = Math.sqrt(Math.pow(local.x - corner.x, 2) + Math.pow(local.y - corner.y, 2));
                if (dist < scaleTolerance) {
                    setCurrentAction('resize');
                    dragStateRef.current = { ...dragStateRef.current, startX: x, startY: y, startW: l.w, startH: l.h };
                    return;
                }
            }

            if (Math.abs(local.x) > l.w / 2 + 10 / zoom || Math.abs(local.y) > l.h / 2 + 10 / zoom) {
                if (Math.abs(local.x) < l.w / 2 + 60 / zoom && Math.abs(local.y) < l.h / 2 + 60 / zoom) {
                    setCurrentAction('rotate');
                    dragStateRef.current = { ...dragStateRef.current, startAngle: Math.atan2(y - l.y, x - l.x) - l.rotation };
                    return;
                }
            }

            if (Math.abs(local.x) < l.w / 2 && Math.abs(local.y) < l.h / 2) {
                setCurrentAction('move');
                dragStateRef.current = { ...dragStateRef.current, offsetX: x - l.x, offsetY: y - l.y };
                return;
            }
        }

        let found = false;
        for (let i = layers.length - 1; i >= 0; i--) {
            const l = layers[i];
            const local = worldToLocal(x, y, l);
            if (Math.abs(local.x) < l.w / 2 && Math.abs(local.y) < l.h / 2) {
                setSelectedIndex(i);
                setCurrentAction('move');
                dragStateRef.current = { ...dragStateRef.current, offsetX: x - l.x, offsetY: y - l.y };
                found = true; break;
            }
        }
        if (!found) setSelectedIndex(-1);
    };

    useEffect(() => {
        const handleMouseMove = (e: MouseEvent) => {
            if (!currentAction) {
                const { x, y } = getMousePos(e);
                const canvas = canvasRef.current;
                if (!canvas) return;

                if (selectedIndex !== -1) {
                    const l = layers[selectedIndex];
                    if (l.btnHitArea) {
                        const b = l.btnHitArea;
                        if (x >= b.x - b.w / 2 && x <= b.x + b.w / 2 && y >= b.y - b.h / 2 && y <= b.y + b.h / 2) {
                            canvas.style.cursor = "pointer";
                            return;
                        }
                    }
                    const local = worldToLocal(x, y, l);
                    const scaleTolerance = (HANDLE_SIZE * 1.2) / zoom;
                    let inScaleZone = false;
                    const corners = [{ x: -l.w / 2, y: -l.h / 2 }, { x: l.w / 2, y: -l.h / 2 }, { x: -l.w / 2, y: l.h / 2 }, { x: l.w / 2, y: l.h / 2 }];
                    for (let corner of corners) { if (Math.sqrt(Math.pow(local.x - corner.x, 2) + Math.pow(local.y - corner.y, 2)) < scaleTolerance) { inScaleZone = true; break; } }

                    if (inScaleZone) { canvas.style.cursor = "nwse-resize"; canvas.classList.remove("cursor-rotate"); }
                    else if (Math.abs(local.x) > l.w / 2 + 10 / zoom && Math.abs(local.x) < l.w / 2 + 60 / zoom && Math.abs(local.y) > l.h / 2 + 10 / zoom && Math.abs(local.y) < l.h / 2 + 60 / zoom) { canvas.className = "cursor-rotate"; }
                    else if (Math.abs(local.x) < l.w / 2 && Math.abs(local.y) < l.h / 2) { canvas.style.cursor = "move"; canvas.classList.remove("cursor-rotate"); }
                    else { canvas.style.cursor = "default"; canvas.classList.remove("cursor-rotate"); }
                }
                return;
            }

            if (currentAction === 'pan') {
                const dx = e.clientX - dragStateRef.current.startX;
                const dy = e.clientY - dragStateRef.current.startY;
                setPanOffset({
                    x: dragStateRef.current.startPanX + dx,
                    y: dragStateRef.current.startPanY + dy
                });
                return;
            }

            const { x, y } = getMousePos(e);
            if (selectedIndex === -1) return;

            setLayers(prev => {
                const newLayers = [...prev];
                const l = newLayers[selectedIndex];
                const ds = dragStateRef.current;
                if (currentAction === 'move') {
                    let nx = x - ds.offsetX, ny = y - ds.offsetY;
                    if (Math.abs(nx - canvasWidth / 2) < SNAP_THRESHOLD) nx = canvasWidth / 2;
                    if (Math.abs(ny - canvasHeight / 2) < SNAP_THRESHOLD) ny = canvasHeight / 2;
                    l.x = nx; l.y = ny;
                } else if (currentAction === 'resize') {
                    const distStart = Math.sqrt(Math.pow(ds.startX - l.x, 2) + Math.pow(ds.startY - l.y, 2));
                    const distCurrent = Math.sqrt(Math.pow(x - l.x, 2) + Math.pow(y - l.y, 2));
                    l.w = ds.startW * (distCurrent / distStart);
                    l.h = ds.startH * (distCurrent / distStart);
                } else if (currentAction === 'rotate') {
                    l.rotation = Math.atan2(y - l.y, x - l.x) - ds.startAngle;
                }
                return newLayers;
            });
        };

        const handleTouchMove = (e: TouchEvent) => {
            if (e.touches.length === 2) {
                e.preventDefault();
                const touch1 = e.touches[0];
                const touch2 = e.touches[1];
                const midX = (touch1.clientX + touch2.clientX) / 2;
                const midY = (touch1.clientY + touch2.clientY) / 2;

                if (currentAction !== 'pan') {
                    setCurrentAction('pan');
                    dragStateRef.current = {
                        ...dragStateRef.current,
                        startX: midX,
                        startY: midY,
                        startPanX: panOffsetRef.current.x,
                        startPanY: panOffsetRef.current.y
                    };
                } else {
                    const dx = midX - dragStateRef.current.startX;
                    const dy = midY - dragStateRef.current.startY;
                    setPanOffset({
                        x: dragStateRef.current.startPanX + dx,
                        y: dragStateRef.current.startPanY + dy
                    });
                }
            }
        };

        const handleMouseUp = () => setCurrentAction(null);

        window.addEventListener('mousemove', handleMouseMove);
        window.addEventListener('mouseup', handleMouseUp);
        window.addEventListener('touchmove', handleTouchMove, { passive: false });
        window.addEventListener('touchend', handleMouseUp);
        return () => {
            window.removeEventListener('mousemove', handleMouseMove);
            window.removeEventListener('mouseup', handleMouseUp);
            window.removeEventListener('touchmove', handleTouchMove);
            window.removeEventListener('touchend', handleMouseUp);
        };
    }, [currentAction, selectedIndex, getMousePos, canvasWidth, canvasHeight, setLayers, zoom, layers, canvasRef, tool, setPanOffset]);

    return {
        currentAction,
        handleMouseDown
    };
};
