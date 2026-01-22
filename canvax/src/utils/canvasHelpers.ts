import type { Layer } from '../types';

export const HANDLE_SIZE = 12;
export const SNAP_THRESHOLD = 10;
export const ROTATE_ICON_OFFSET = 35;
export const BTN_WIDTH = 120;
export const BTN_HEIGHT = 32;
export const BTN_OFFSET_Y = 30;

export const worldToLocal = (mx: number, my: number, l: Layer) => {
    const dx = mx - l.x, dy = my - l.y;
    const cos = Math.cos(-l.rotation), sin = Math.sin(-l.rotation);
    return { x: dx * cos - dy * sin, y: dx * sin + dy * cos };
};

export const drawRotateIcon = (ctx: CanvasRenderingContext2D, x: number, y: number, angle: number, zoom: number) => {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(angle);
    ctx.beginPath();
    ctx.strokeStyle = '#3b82f6';
    ctx.lineWidth = 2 / zoom;
    ctx.arc(0, 0, 10 / zoom, 0, Math.PI / 1.5);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(8 / zoom, 8 / zoom);
    ctx.lineTo(12 / zoom, 12 / zoom);
    ctx.lineTo(4 / zoom, 12 / zoom);
    ctx.fillStyle = '#3b82f6';
    ctx.fill();
    ctx.restore();
};

export const handleBeautify = (layer: Layer, layers: Layer[]) => {
    const invW = layer.w * 2;
    const invH = layer.h * 2;
    const temp = document.createElement('canvas');
    temp.width = invW;
    temp.height = invH;
    const tCtx = temp.getContext('2d');
    if (!tCtx) return;

    tCtx.fillStyle = 'white';
    tCtx.fillRect(0, 0, invW, invH);

    tCtx.save();
    tCtx.translate(invW / 2, invH / 2);
    tCtx.rotate(-layer.rotation);
    tCtx.translate(-layer.x, -layer.y);

    layers.forEach(l => {
        if (!l.visible) return;
        tCtx.save();
        tCtx.translate(l.x, l.y);
        tCtx.rotate(l.rotation);
        if (l.isBeautified) tCtx.filter = "contrast(1.1) brightness(1.1) saturate(1.2)";
        tCtx.drawImage(l.img, -l.w / 2, -l.h / 2, l.w, l.h);
        tCtx.restore();
    });
    tCtx.restore();

    temp.toBlob(async (blob) => {
        if (!blob) return;
        const formData = new FormData();
        formData.append('file', blob, `beautified-${layer.name.replace(/\s/g, '-')}.png`);

        try {
            const response = await fetch('https://hohohihi.app.n8n.cloud/webhook/b9cbeef8-c419-4781-baa7-791a3be9d1bc', {
                method: 'POST',
                body: formData
            });

            if (response.ok) {
                console.log('Beautify request sent successfully');
            } else {
                console.error('Beautify request failed', await response.text());
            }
        } catch (error) {
            console.error('Error sending beautify request:', error);
        }
    }, 'image/png');
};

export const drawBeautifyButton = (ctx: CanvasRenderingContext2D, layer: Layer, zoom: number) => {
    const invW = layer.w * 2;
    const invH = layer.h * 2;
    const cos = Math.cos(layer.rotation);
    const sin = Math.sin(layer.rotation);
    const corners = [
        { x: -invW / 2, y: -invH / 2 },
        { x: invW / 2, y: -invH / 2 },
        { x: -invW / 2, y: invH / 2 },
        { x: invW / 2, y: invH / 2 }
    ];
    let maxY = -Infinity;
    corners.forEach(c => {
        const gy = layer.y + (c.x * sin + c.y * cos);
        if (gy > maxY) maxY = gy;
    });

    const btnX = layer.x;
    const btnY = maxY + (BTN_OFFSET_Y / zoom);

    ctx.save();
    ctx.translate(layer.x, layer.y);
    ctx.rotate(layer.rotation);
    ctx.setLineDash([10 / zoom, 5 / zoom]);
    ctx.strokeStyle = 'rgba(59, 130, 246, 0.3)';
    ctx.lineWidth = 1 / zoom;
    ctx.strokeRect(-invW / 2, -invH / 2, invW, invH);
    ctx.restore();

    ctx.save();
    ctx.translate(btnX, btnY);
    ctx.shadowColor = "rgba(0,0,0,0.15)";
    ctx.shadowBlur = 12 / zoom;
    ctx.shadowOffsetY = 4 / zoom;
    ctx.fillStyle = '#3b82f6';
    const w = BTN_WIDTH / zoom;
    const h = BTN_HEIGHT / zoom;
    const r = 10 / zoom;
    ctx.beginPath();
    // @ts-ignore
    if (ctx.roundRect) ctx.roundRect(-w / 2, -h / 2, w, h, r);
    else ctx.rect(-w / 2, -h / 2, w, h);
    ctx.fill();

    ctx.shadowBlur = 0;
    ctx.shadowOffsetY = 0;
    ctx.fillStyle = 'white';
    ctx.font = `bold ${12 / zoom}px sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText("✨ Percantik & Simpan", 0, 0);
    ctx.restore();

    layer.btnHitArea = { x: btnX, y: btnY, w: w, h: h };
};
