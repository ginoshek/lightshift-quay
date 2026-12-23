const Quay = (() => {
  "use strict";

  // All lengths are in metres. The character origin is the centre of the feet.
  const hz = 120, dt = 1 / hz;
  const gravity = 20.8, jumpSpeed = 9.4, runSpeed = 5.2;
  const grace = 12, buffer = 14;
  const halfWidth = 0.275, height = 1.22, foot = 0.25;
  const checkpoint = 5, ferry = 7, goal = 48.2;
  const xMin = -1.425, xMax = 49.775;
  // Centre, top, full width, phase. -1 is permanent.
  const layout = [
    [0,     0,    3.4,  -1],
    [4.1,   0.35, 3.5,  -1],
    [8.25,  0.90, 3.6,   0],
    [12.55, 1.35, 3.35,  0],
    [16.95, 2.10, 3.2,   1],
    [21.2,  1.35, 4.1,  -1],
    [25.5,  1.90, 3.1,   1],
    [29.95, 1.40, 3.0,  -1],
    [34.25, 2.25, 3.15,  0],
    [38.55, 3.05, 2.9,   1],
    [43.05, 2.10, 3.0,   0],
    [47.65, 1.55, 4.8,  -1]
  ];

  function make() {
    const platforms = layout.map(([x, y, w, p]) => ({x, y, w, p}));
    platforms[ferry].move = true;
    const lights = [2, 6, 9].map(i => ({
      x: platforms[i].x, y: platforms[i].y + 1.05, on: false
    }));
    return {
      x: 0, y: 0, vx: 0, vy: 0, tick: 0, ground: 0, lastDeck: 0, phase: 0,
      platforms, lights, cp: 0, deaths: 0, win: false,
      held: 0, lateUntil: -1, jumpUntil: -1
    };
  }

  function active(p, phase) {
    return p.p === -1 || p.p === phase;
  }
  function approach(v, target, delta) {
    return v < target ? Math.min(target, v + delta) : Math.max(target, v - delta);
  }
  function depart(s) {
    s.ground = -1;
    s.lateUntil = s.tick + grace;
  }
  function jump(s) {
    s.ground = -1;
    s.vy = jumpSpeed;
    s.lateUntil = s.jumpUntil = -1;
  }
  function resetFeet(s) {
    const base = s.platforms[s.cp];
    s.x = base.x;
    s.y = base.y;
    s.vx = s.vy = 0;
    s.phase = s.cp === checkpoint ? 1 : 0;
    s.ground = s.lastDeck = s.cp;
    s.deaths++;
    s.lateUntil = s.jumpUntil = -1;
    // Keep the input latch and lit lamps. Holding a key cannot cause a new edge.
  }

  function step(s, mask) {
    if (s.win) return s;
    mask &= 15;
    const pressed = mask & ~s.held;
    s.held = mask;
    ++s.tick;
    if (pressed & 8) s.phase ^= 1;
    if (pressed & 4) s.jumpUntil = s.tick + buffer;

    const boat = s.platforms[ferry], before = boat.x;
    boat.x = layout[ferry][0] + 0.7 * Math.sin(2 * Math.PI * (s.tick % 480) / 480);
    const shift = boat.x - before;
    const oldX = s.x, oldY = s.y;
    if (s.ground >= 0 && !active(s.platforms[s.ground], s.phase)) depart(s);
    if (s.jumpUntil >= s.tick && (s.ground >= 0 || s.tick <= s.lateUntil)) jump(s);

    const direction = ((mask & 2) !== 0 ? 1 : 0) - (mask & 1);
    const acceleration = s.ground >= 0 ? (direction ? 40 : 48) : (direction ? 32 : 24);
    s.vx = approach(s.vx, direction * runSpeed, acceleration * dt);
    s.x += s.vx * dt + (s.ground === ferry ? shift : 0);
    if (s.x < xMin || s.x > xMax) {
      s.x = Math.max(xMin, Math.min(xMax, s.x));
      s.vx = 0;
    }

    if (s.ground >= 0) {
      const under = s.platforms[s.ground];
      if (Math.abs(s.x - under.x) > under.w / 2 + foot) depart(s);
    }

    if (s.ground < 0) {
      const nextY = oldY + dt * (s.vy - gravity * dt / 2);
      s.vy -= gravity * dt;
      s.y = nextY;
      // One-way tops. Check both bodies at the actual downward plane crossing.
      if (s.vy <= 0 && nextY < oldY) {
        for (let i = 0; i < s.platforms.length; ++i) {
          const p = s.platforms[i];
          if (!active(p, s.phase) || oldY < p.y || nextY > p.y || p.y < s.y) continue;
          const f = (oldY - p.y) / (oldY - nextY);
          const centre = p.x - (i === ferry ? shift * (1 - f) : 0);
          const contactX = oldX + (s.x - oldX) * f;
          if (Math.abs(contactX - centre) > p.w / 2 + foot ||
              Math.abs(s.x - p.x) > p.w / 2 + foot) continue;
          s.ground = i;
          s.y = p.y;
          s.vy = 0;
          s.lateUntil = -1;
        }
      }
    }
    if (s.y < -3.6) {
      resetFeet(s);
      return s;
    }

    if (s.ground >= 0) s.lastDeck = s.ground;
    if (s.ground === checkpoint) s.cp = checkpoint;
    for (const light of s.lights) {
      if (light.on) continue;
      // Light trigger is a small circle around its glowing centre.
      const dx = Math.max(0, Math.abs(s.x - light.x) - halfWidth);
      const dy = Math.max(0, s.y - light.y, light.y - s.y - height);
      if (dx * dx + dy * dy <= 0.38 * 0.38) light.on = true;
    }
    if (s.ground === s.platforms.length - 1 && Math.abs(s.x - goal) <= 0.48 &&
        s.lights.every(light => light.on)) {
      s.win = true;
    } else if (s.ground >= 0 && s.jumpUntil >= s.tick) {
      // Buffered takeoff still touches the checkpoint and lamps on this tick.
      jump(s);
    }
    return s;
  }

  return {make, step, hz, checkpoint, goal};
})();
if(typeof module!=='undefined')module.exports=Quay;
