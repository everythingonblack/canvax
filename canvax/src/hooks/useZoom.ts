import { useEffect, type RefObject } from 'react';

export const useZoom = (
    zoom: number,
    setZoom: (zoom: number) => void,
    workspaceRef: RefObject<HTMLDivElement | null>,
    panOffset: { x: number; y: number },
    setPanOffset: React.Dispatch<React.SetStateAction<{ x: number; y: number }>>
) => {
    useEffect(() => {
        const handleWheel = (e: WheelEvent) => {
            if (e.ctrlKey || e.metaKey || e.deltaY !== 0) {
                e.preventDefault();
                const ZOOM_SENSITIVITY = 0.001;
                let newZoom = zoom * Math.exp(-e.deltaY * ZOOM_SENSITIVITY);
                newZoom = Math.min(Math.max(0.1, newZoom), 20);

                if (workspaceRef.current) {
                    const rect = workspaceRef.current.getBoundingClientRect();
                    const mouseX = e.clientX - rect.left;
                    const mouseY = e.clientY - rect.top;

                    const newPanX = mouseX - (mouseX - panOffset.x) * (newZoom / zoom);
                    const newPanY = mouseY - (mouseY - panOffset.y) * (newZoom / zoom);

                    setPanOffset({ x: newPanX, y: newPanY });
                }

                setZoom(newZoom);
            }
        };

        const workspace = workspaceRef.current;
        if (workspace) {
            workspace.addEventListener('wheel', handleWheel, { passive: false });
        }
        return () => {
            if (workspace) workspace.removeEventListener('wheel', handleWheel);
        };
    }, [zoom, setZoom, workspaceRef, panOffset, setPanOffset]);
};
