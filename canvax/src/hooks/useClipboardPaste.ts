import { useEffect } from 'react';
import type { Layer } from '../types';

export const useClipboardPaste = (
    canvasWidth: number,
    canvasHeight: number,
    layersCount: number,
    setLayers: React.Dispatch<React.SetStateAction<Layer[]>>,
    setSelectedIndex: (index: number) => void
) => {
    useEffect(() => {
        const handlePaste = async (e: ClipboardEvent) => {
            const items = e.clipboardData?.items;
            if (!items) return;
            for (let item of items) {
                if (item.type.indexOf('image') !== -1) {
                    const blob = item.getAsFile();
                    if (!blob) continue;
                    const img = new Image();
                    img.src = URL.createObjectURL(blob);
                    img.onload = () => {
                        let scale = Math.min(1, (canvasWidth * 0.5) / img.width);
                        const newLayer: Layer = {
                            id: Date.now(),
                            name: `Layer ${layersCount + 1}`,
                            img: img,
                            x: canvasWidth / 2,
                            y: canvasHeight / 2,
                            w: img.width * scale,
                            h: img.height * scale,
                            rotation: 0,
                            visible: true,
                            isBeautified: false
                        };
                        setLayers(prev => [...prev, newLayer]);
                        setSelectedIndex(layersCount);
                    };
                }
            }
        };

        window.addEventListener('paste', handlePaste);
        return () => window.removeEventListener('paste', handlePaste);
    }, [canvasWidth, canvasHeight, layersCount, setLayers, setSelectedIndex]);
};
