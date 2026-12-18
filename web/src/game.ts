import kaplay from "kaplay";
import { clampBasket, LIVES, loseLife } from "./lib/catch";

export interface GameEvents {
  /** The player scored. x and y are CSS pixels inside the play area. */
  onHit(points: number, x: number, y: number): void;
  /** The game ended. */
  onDone(): void;
}


// A complete, playable game in ~75 lines — because KAPLAY gives you sprites,
// input, gravity, areas and collisions as verbs. Compare this to hand-rolling a
// game loop, a renderer and a physics step on a raw <canvas>. Replace the body of
// the "play" scene to build your own game; keep `createGame`'s signature so
// App.tsx can mount it.
//
// Catch: move the basket to catch falling fruit. Miss three and it's game over.

const VW = 400; // virtual width  (KAPLAY letterboxes this to the real canvas)
const VH = 600; // virtual height

export function createGame(container: HTMLElement, events: GameEvents): { destroy(): void } {
  const canvas = document.createElement("canvas");
  canvas.className = "block h-full w-full touch-none";
  container.appendChild(canvas);

  /** Map a point in the virtual resolution to CSS pixels inside the container (letterboxed). */
  function toCss(x: number, y: number): { x: number; y: number } {
    const c = canvas.getBoundingClientRect();
    const h = container.getBoundingClientRect();
    const scale = Math.min(c.width / VW, c.height / VH);
    return {
      x: c.left - h.left + (c.width - VW * scale) / 2 + x * scale,
      y: c.top - h.top + (c.height - VH * scale) / 2 + y * scale,
    };
  }

  const k = kaplay({
    canvas,
    width: VW,
    height: VH,
    letterbox: true,
    background: [24, 24, 27],
    global: false, // don't pollute window — call methods on `k`
    pixelDensity: Math.min(window.devicePixelRatio || 1, 2),
  });

  k.scene("play", () => {
    let lives = LIVES;

    const basket = k.add([
      k.rect(72, 20, { radius: 4 }),
      k.color(16, 185, 129), // brand emerald
      k.area(),
      k.anchor("center"),
      k.pos(VW / 2, VH - 48),
      "basket",
    ]);

    // Move the basket to the pointer (touch or mouse) — the whole control scheme.
    k.onMouseMove((mpos) => {
      basket.pos.x = clampBasket(mpos.x, VW);
    });
    // Keyboard fallback for desktop.
    k.onUpdate(() => {
      if (k.isKeyDown("left")) basket.pos.x = clampBasket(basket.pos.x - 6, VW);
      if (k.isKeyDown("right")) basket.pos.x = clampBasket(basket.pos.x + 6, VW);
    });

    // Spawn a piece of fruit that falls at a random speed.
    function spawnFruit() {
      k.add([
        k.circle(k.rand(8, 13)),
        k.color(k.choose([k.rgb(239, 68, 68), k.rgb(250, 204, 21), k.rgb(59, 130, 246), k.rgb(244, 114, 182)])),
        k.area(),
        k.anchor("center"),
        k.pos(k.rand(24, VW - 24), -20),
        k.move(k.DOWN, k.rand(120, 220)),
        "fruit",
      ]);
      k.wait(k.rand(0.5, 1.1), spawnFruit);
    }
    spawnFruit();

    basket.onCollide("fruit", (fruit) => {
      const at = toCss(fruit.pos.x, fruit.pos.y);
      k.destroy(fruit);
      events.onHit(1, at.x, at.y);
    });

    // A fruit that falls past the bottom costs a life.
    k.onUpdate("fruit", (fruit) => {
      if (fruit.pos.y > VH + 20) {
        k.destroy(fruit);
        lives = loseLife(lives);
        if (lives <= 0) {
          k.go("over");
          events.onDone();
        }
      }
    });
  });

  // The result screen is a React overlay (App.tsx); this scene just idles behind it.
  k.scene("over", () => {});

  k.go("play");

  // KAPLAY manages the RAF loop; return a teardown so React can unmount cleanly.
  return {
    destroy() {
      k.quit();
      canvas.remove();
    },
  };
}
