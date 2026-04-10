export interface Point {
  x: number;
  y: number;
}

export interface Size {
  width: number;
  height: number;
}

export type PlayerState = 'idle' | 'walk' | 'run' | 'jump_small' | 'jump_big' | 'fall';

export interface SpriteConfig {
  url: string;
  frames: Point[];
  frameSize: Size;
}

export interface Entity {
  id: string;
  pos: Point;
  vel: Point;
  size: Size;
  type: 'player' | 'enemy' | 'platform';
}

export interface GameState {
  player: Entity & { state: PlayerState; facing: 'left' | 'right'; frame: number };
  enemies: Entity[];
  platforms: Entity[];
  camera: Point;
}
