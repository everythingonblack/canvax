import { useCallback, useEffect, type RefObject } from 'react';
import type { Layer, Action } from '../types';
import {
    HANDLE_SIZE,
    SNAP_THRESHOLD,
    ROTATE_ICON_OFFSET,
    drawRotateIcon,
    drawBeautifyButton
} from '../utils/canvasHelpers';

export const useCanvasRendering = (
    canvasRef: RefObject<HTMLCanvasElement | null>,
    layers: Layer[],
    selectedIndex: number,
    zoom: number,
    currentAction: Action,
    canvasWidth: number,
    canvasHeight: number,
    panOffset: { x: number; y: number }
) => {
    const render = useCallback(() => {
        const canvas = canvasRef.current;
        if (!canvas) return;
        const ctx = canvas.getContext('2d');
        if (!ctx) return;

        ctx.clearRect(0, 0, canvas.width, canvas.height);

        layers.forEach((layer, index) => {
            if (!layer.visible) return;
            ctx.save();
            ctx.translate(layer.x, layer.y);
            ctx.rotate(layer.rotation);

            if (layer.isBeautified) {
                ctx.filter = "contrast(1.1) brightness(1.1) saturate(1.2)";
            }

            ctx.drawImage(layer.img, -layer.w / 2, -layer.h / 2, layer.w, layer.h);
            ctx.filter = "none";

            if (index === selectedIndex) {
                ctx.strokeStyle = '#3b82f6';
                ctx.lineWidth = 2 / zoom;
                ctx.strokeRect(-layer.w / 2, -layer.h / 2, layer.w, layer.h);

                ctx.fillStyle = 'white';
                const corners = [
                    [-layer.w / 2, -layer.h / 2], [layer.w / 2, -layer.h / 2],
                    [-layer.w / 2, layer.h / 2], [layer.w / 2, layer.h / 2]
                ];
                corners.forEach(c => {
                    ctx.beginPath();
                    ctx.arc(c[0], c[1], HANDLE_SIZE / (2 * zoom), 0, Math.PI * 2);
                    ctx.fill();
                    ctx.stroke();
                });

                const rotateOffsets = [
                    [-layer.w / 2 - ROTATE_ICON_OFFSET / zoom, -layer.h / 2 - ROTATE_ICON_OFFSET / zoom, Math.PI],
                    [layer.w / 2 + ROTATE_ICON_OFFSET / zoom, -layer.h / 2 - ROTATE_ICON_OFFSET / zoom, -Math.PI / 2],
                    [-layer.w / 2 - ROTATE_ICON_OFFSET / zoom, layer.h / 2 + ROTATE_ICON_OFFSET / zoom, Math.PI / 2],
                    [layer.w / 2 + ROTATE_ICON_OFFSET / zoom, layer.h / 2 + ROTATE_ICON_OFFSET / zoom, 0]
                ];
                rotateOffsets.forEach(ro => drawRotateIcon(ctx, ro[0], ro[1], ro[2], zoom));
            }
            ctx.restore();

            if (index === selectedIndex) {
                drawBeautifyButton(ctx, layer, zoom);
            }
        });

        if (currentAction === 'move' && selectedIndex !== -1) {
            const l = layers[selectedIndex];
            ctx.setLineDash([5, 5]);
            ctx.strokeStyle = '#3b82f6';
            ctx.lineWidth = 1 / zoom;
            if (Math.abs(l.y - canvasHeight / 2) < SNAP_THRESHOLD) {
                ctx.beginPath(); ctx.moveTo(0, canvasHeight / 2); ctx.lineTo(canvasWidth, canvasHeight / 2); ctx.stroke();
            }
            if (Math.abs(l.x - canvasWidth / 2) < SNAP_THRESHOLD) {
                ctx.beginPath(); ctx.moveTo(canvasWidth / 2, 0); ctx.lineTo(canvasWidth / 2, canvasHeight); ctx.stroke();
            }
            ctx.setLineDash([]);
        }
    }, [layers, selectedIndex, zoom, currentAction, canvasRef, canvasWidth, canvasHeight]);

    useEffect(() => {
        render();
    }, [render]);

    return { render };
};
