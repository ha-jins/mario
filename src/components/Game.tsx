import React, { useEffect, useRef, useState } from 'react';
import { GameState, PlayerState } from '../types';

// Constants for the game
const GRAVITY = 0.8;
const WALK_SPEED = 3;
const RUN_SPEED = 6;
const JUMP_SMALL = -12;
const JUMP_BIG = -18;
const FPS = 24;
const FRAME_TIME = 1000 / FPS;

const CHAR_IMAGE_1 = "https://ha-jins.github.io/images/1.png"; 
const CHAR_IMAGE_2 = "https://ha-jins.github.io/images/2.png"; 
const CHAR_IMAGE_3 = "https://ha-jins.github.io/images/3.png"; 
const CHAR_IMAGE_4 = "https://ha-jins.github.io/images/4.png"; 

const SPRITE_SIZE = 48;
const TILE_SIZE = 40;

const SPRITES = {
  idle: Array.from({ length: 10 }, (_, i) => ({ img: 1, x: i, y: 0 })),
  walk: Array.from({ length: 10 }, (_, i) => ({ img: 1, x: i, y: 1 })),
  run: Array.from({ length: 6 }, (_, i) => ({ img: 1, x: i, y: 2 })),
  jump_small: [{ img: 1, x: 0, y: 3 }],
  jump_big: Array.from({ length: 5 }, (_, i) => ({ img: 1, x: i + 1, y: 3 })),
  fall: [{ img: 1, x: 5, y: 3 }] 
};

function checkCollision(rect1: any, rect2: any) {
  return rect1.pos.x < rect2.pos.x + rect2.size.width &&
         rect1.pos.x + rect1.size.width > rect2.pos.x &&
         rect1.pos.y < rect2.pos.y + rect2.size.height &&
         rect1.pos.y + rect1.size.height > rect2.pos.y;
}

export default function Game() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [imagesLoaded, setImagesLoaded] = useState(false);
  const [gameState, setGameState] = useState<GameState>({
    player: {
      id: 'player',
      pos: { x: 100, y: 200 },
      vel: { x: 0, y: 0 },
      size: { width: 32, height: 40 },
      type: 'player',
      state: 'idle',
      facing: 'right',
      frame: 0,
    },
    enemies: [
      { id: 'e1', pos: { x: 800, y: 360 }, vel: { x: -2, y: 0 }, size: { width: 40, height: 40 }, type: 'enemy' },
      { id: 'e2', pos: { x: 1500, y: 360 }, vel: { x: -1, y: 0 }, size: { width: 40, height: 40 }, type: 'enemy' },
    ],
    platforms: [
      { id: 'g1', pos: { x: 0, y: 400 }, vel: { x: 0, y: 0 }, size: { width: 1200, height: 50 }, type: 'platform' },
      { id: 'g2', pos: { x: 1300, y: 400 }, vel: { x: 0, y: 0 }, size: { width: 800, height: 50 }, type: 'platform' },
      { id: 'g3', pos: { x: 2250, y: 400 }, vel: { x: 0, y: 0 }, size: { width: 2000, height: 50 }, type: 'platform' },
      { id: 'pipe1', pos: { x: 600, y: 320 }, vel: { x: 0, y: 0 }, size: { width: 80, height: 80 }, type: 'platform' },
      { id: 'pipe2', pos: { x: 900, y: 280 }, vel: { x: 0, y: 0 }, size: { width: 80, height: 120 }, type: 'platform' },
      { id: 'pipe3', pos: { x: 1100, y: 240 }, vel: { x: 0, y: 0 }, size: { width: 80, height: 160 }, type: 'platform' },
      { id: 'b1', pos: { x: 400, y: 250 }, vel: { x: 0, y: 0 }, size: { width: 40, height: 40 }, type: 'platform' },
      { id: 'b2', pos: { x: 440, y: 250 }, vel: { x: 0, y: 0 }, size: { width: 40, height: 40 }, type: 'platform' },
      { id: 'b3', pos: { x: 480, y: 250 }, vel: { x: 0, y: 0 }, size: { width: 40, height: 40 }, type: 'platform' },
      { id: 'b4', pos: { x: 440, y: 120 }, vel: { x: 0, y: 0 }, size: { width: 40, height: 40 }, type: 'platform' },
      { id: 'b5', pos: { x: 1500, y: 250 }, vel: { x: 0, y: 0 }, size: { width: 120, height: 40 }, type: 'platform' },
      { id: 'b6', pos: { x: 1700, y: 150 }, vel: { x: 0, y: 0 }, size: { width: 120, height: 40 }, type: 'platform' },
    ],
    camera: { x: 0, y: 0 },
  });

  const keys = useRef<{ [key: string]: boolean }>({});
  const images = useRef<{ [key: number]: HTMLImageElement }>({});
  const lastUpdate = useRef<number>(0);
  const frameCounter = useRef<number>(0);
  const onGroundRef = useRef<boolean>(false);

  useEffect(() => {
    const loadImages = async () => {
      const urls = [CHAR_IMAGE_1, CHAR_IMAGE_2, CHAR_IMAGE_3, CHAR_IMAGE_4];
      const promises = urls.map((url, index) => {
        return new Promise((resolve) => {
          const img = new Image();
          img.referrerPolicy = "no-referrer";
          img.onload = () => {
            images.current[index + 1] = img;
            resolve(img);
          };
          img.onerror = () => {
            console.error(`Failed to load image: ${url}`);
            resolve(null);
          };
          img.src = url;
        });
      });
      await Promise.all(promises);
      setImagesLoaded(true);
    };
    loadImages();

    const handleKeyDown = (e: KeyboardEvent) => { keys.current[e.key] = true; };
    const handleKeyUp = (e: KeyboardEvent) => { keys.current[e.key] = false; };
    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);

    const loop = (time: number) => {
      if (time - lastUpdate.current >= FRAME_TIME) {
        update();
        lastUpdate.current = time;
      }
      draw();
      requestAnimationFrame(loop);
    };
    requestAnimationFrame(loop);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
    };
  }, []);

  const update = () => {
    setGameState(prev => {
      const newState = { ...prev };
      const player = { ...newState.player };
      const isShift = keys.current['Shift'];
      const isLeft = keys.current['ArrowLeft'];
      const isRight = keys.current['ArrowRight'];
      const isSpace = keys.current[' '];

      let targetSpeed = 0;
      if (isLeft) targetSpeed = isShift ? -WALK_SPEED : -RUN_SPEED;
      if (isRight) targetSpeed = isShift ? WALK_SPEED : RUN_SPEED;

      player.vel.x += (targetSpeed - player.vel.x) * 0.2;
      if (Math.abs(player.vel.x) < 0.1) player.vel.x = 0;

      player.vel.y += GRAVITY;
      player.pos.y += player.vel.y;
      onGroundRef.current = false;
      for (const platform of newState.platforms) {
        if (checkCollision(player, platform)) {
          if (player.vel.y > 0) {
            player.pos.y = platform.pos.y - player.size.height;
            player.vel.y = 0;
            onGroundRef.current = true;
          } else if (player.vel.y < 0) {
            player.pos.y = platform.pos.y + platform.size.height;
            player.vel.y = 0;
          }
        }
      }

      player.pos.x += player.vel.x;
      for (const platform of newState.platforms) {
        if (checkCollision(player, platform)) {
          if (player.vel.x > 0) {
            player.pos.x = platform.pos.x - player.size.width;
            player.vel.x = 0;
          } else if (player.vel.x < 0) {
            player.pos.x = platform.pos.x + player.size.width;
            player.vel.x = 0;
          }
        }
      }

      if (isSpace && onGroundRef.current) {
        const isRunning = Math.abs(player.vel.x) > WALK_SPEED;
        player.vel.y = isRunning ? JUMP_BIG : JUMP_SMALL;
        player.state = isRunning ? 'jump_big' : 'jump_small';
        onGroundRef.current = false;
      }

      if (player.pos.y > 600) {
        player.pos = { x: 100, y: 200 };
        player.vel = { x: 0, y: 0 };
      }

      if (!onGroundRef.current) {
        if (player.vel.y > 0) player.state = 'fall';
      } else if (Math.abs(player.vel.x) > 0.5) {
        player.state = Math.abs(player.vel.x) > WALK_SPEED + 0.5 ? 'run' : 'walk';
        player.facing = player.vel.x > 0 ? 'right' : 'left';
      } else {
        player.state = 'idle';
      }

      frameCounter.current++;
      const animFrames = (SPRITES as any)[player.state];
      player.frame = Math.floor(frameCounter.current) % animFrames.length;
      newState.camera.x = Math.max(0, player.pos.x - 400);

      newState.enemies = newState.enemies.map(e => {
        const newE = { ...e };
        newE.pos.x += newE.vel.x;
        if (newE.pos.x < 0 || newE.pos.x > 4000) newE.vel.x *= -1;
        return newE;
      });

      newState.player = player;
      return newState;
    });
  };

  const draw = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = '#87CEEB';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    ctx.save();
    ctx.translate(-gameState.camera.x * 0.5, 0);
    ctx.fillStyle = '#ADD8E6';
    ctx.fillRect(100, 100, 200, 100);
    ctx.fillRect(500, 150, 300, 120);
    ctx.fillRect(1000, 100, 200, 100);
    ctx.restore();

    ctx.save();
    ctx.translate(-gameState.camera.x, -gameState.camera.y);

    gameState.platforms.forEach(p => {
      if (p.id.startsWith('g')) {
        ctx.fillStyle = '#8B4513';
        ctx.fillRect(p.pos.x, p.pos.y, p.size.width, p.size.height);
        ctx.fillStyle = '#228B22';
        ctx.fillRect(p.pos.x, p.pos.y, p.size.width, 10);
      } else if (p.id.startsWith('pipe')) {
        ctx.fillStyle = '#008000';
        ctx.fillRect(p.pos.x, p.pos.y, p.size.width, p.size.height);
        ctx.strokeStyle = '#000';
        ctx.strokeRect(p.pos.x, p.pos.y, p.size.width, p.size.height);
      } else {
        ctx.fillStyle = '#CD853F';
        ctx.fillRect(p.pos.x, p.pos.y, p.size.width, p.size.height);
        ctx.strokeStyle = '#000';
        ctx.strokeRect(p.pos.x, p.pos.y, p.size.width, p.size.height);
      }
    });

    ctx.fillStyle = '#FF0000';
    gameState.enemies.forEach(e => {
      ctx.beginPath();
      ctx.arc(e.pos.x + e.size.width / 2, e.pos.y + e.size.height / 2, e.size.width / 2, 0, Math.PI * 2);
      ctx.fill();
    });

    const player = gameState.player;
    const animFrames = (SPRITES as any)[player.state];
    const frame = animFrames[player.frame % animFrames.length];
    
    // Robust image selection with fallback
    let img = images.current[frame.img];
    if (!img || !img.complete || img.width === 0) {
      for (let i = 1; i <= 4; i++) {
        if (images.current[i] && images.current[i].complete && images.current[i].width > 0) {
          img = images.current[i];
          break;
        }
      }
    }

    if (imagesLoaded && img && img.complete && img.width > 0) {
      ctx.save();
      if (player.facing === 'left') {
        ctx.translate(player.pos.x + player.size.width, player.pos.y - 8);
        ctx.scale(-1, 1);
        ctx.drawImage(img, frame.x * SPRITE_SIZE, frame.y * SPRITE_SIZE, SPRITE_SIZE, SPRITE_SIZE, 0, 0, 48, 48);
      } else {
        ctx.drawImage(img, frame.x * SPRITE_SIZE, frame.y * SPRITE_SIZE, SPRITE_SIZE, SPRITE_SIZE, player.pos.x - 8, player.pos.y - 8, 48, 48);
      }
      ctx.restore();
    } else {
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(player.pos.x, player.pos.y, player.size.width, player.size.height);
      ctx.fillStyle = '#000';
      ctx.font = '10px sans-serif';
      ctx.fillText('Loading...', player.pos.x, player.pos.y - 5);
    }
    ctx.restore();

    ctx.fillStyle = '#000';
    ctx.font = '16px monospace';
    ctx.fillText(`Score: 000000`, 10, 20);
    ctx.fillText(`World 1-1`, 10, 40);
  };

  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-gray-900 p-4">
      <div className="relative border-4 border-gray-700 rounded-lg overflow-hidden shadow-2xl">
        <canvas ref={canvasRef} width={800} height={450} className="bg-sky-400" style={{ imageRendering: 'pixelated' }} />
      </div>
      <div className="mt-8 text-white text-center max-w-2xl">
        <h1 className="text-3xl font-bold mb-4">Neko Adventure: World 1-1</h1>
        <div className="mt-4 grid grid-cols-2 gap-4 text-sm">
          <div className="bg-gray-800 p-3 rounded"><span className="font-bold text-yellow-500">Walk:</span> Shift + Arrows</div>
          <div className="bg-gray-800 p-3 rounded"><span className="font-bold text-yellow-500">Run:</span> Arrows</div>
          <div className="bg-gray-800 p-3 rounded"><span className="font-bold text-yellow-500">Jump:</span> Space</div>
          <div className="bg-gray-800 p-3 rounded"><span className="font-bold text-yellow-500">Idle:</span> 24FPS Animation</div>
        </div>
      </div>
    </div>
  );
}
