export type Layer = {
  id: number;
  name: string;
  img: HTMLImageElement;
  x: number;
  y: number;
  w: number;
  h: number;
  rotation: number;
  visible: boolean;
  isBeautified: boolean;
  btnHitArea?: {
    x: number;
    y: number;
    w: number;
    h: number;
  };
};

export type Action = 'move' | 'resize' | 'rotate' | 'pan' | null;

export type CanvasSize = {
  width: number;
  height: number;
};
