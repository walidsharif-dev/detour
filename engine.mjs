// One coordinate is one lane cell. One edge or wait costs one simulated second.
export function lane(x, y) {
  return Number.isInteger(x) && Number.isInteger(y) && x >= 0 && x <= 16 &&
    y >= 1 && y <= 7 && (x % 4 === 0 || y % 3 === 1);
}

function distance([x, y], [u, v]) {
  return Math.abs(x - u) + Math.abs(y - v);
}

// A* in space and, when reservations are in force, time. Keep the frontier
// simple on this 71-cell map. Manhattan distance never overestimates the cost.
export function route(start, goal, walkable, reserved = [], limit = Infinity) {
  if (!walkable(...start) || !walkable(...goal)) return null;
  const at = (path, t) => path[Math.min(t, path.length - 1)];
  const timed = reserved.length > 0;
  if (timed && !Number.isFinite(limit)) throw new RangeError('Timed search needs a horizon');
  const open = [{point:start, g:0, h:distance(start, goal), parent:null}];
  const best = new Map();
  while (open.length) {
    // Stable order gives reproducible routes when cost and distance tie.
    open.sort((a, b) => (a.g + a.h) - (b.g + b.h) || a.h - b.h);
    const cur = open.shift();
    const {point, g, h} = cur;
    const key = timed ? point.join(',') + ',' + g : point.join(',');
    if (best.has(key)) continue;
    best.set(key, g);
    if (!h && !reserved.some(p => p.some((v,t) => t >= g && !distance(v, point)))) {
      const path = [];
      for (let n = cur; n; n = n.parent) path.push(n.point);
      return path.reverse();
    }
    if (g >= limit) continue;
    const [x, y] = point;
    const choices = [[x, y-1], [x, y+1], [x+1,y], [x-1,y]];
    if (timed) choices.push([x, y]);
    for (const next of choices) {
      if (!walkable(...next)) continue;
      const conflict = reserved.some(p => {
        const before = at(p, g), after = at(p, g+1);
        return !distance(next, after) || (!distance(next, before) && !distance(point, after));
      });
      if (!conflict) open.push({point:next, g:g+1, h:distance(next, goal), parent:cur});
    }
  }
  return null;
}

// Plan in dispatch order. Protect later vehicles' starting cells until
// planned so a stranded vehicle can always stay safely in its home lane.
export function dispatch(jobs, walkable, limit = 40) {
  const reservations = [];
  return jobs.map(({id, start, goal}, i) => {
    const others = jobs.slice(i+1).map(j => j.start);
    const clear = (x, y) => walkable(x,y) && !others.some(([u,v]) => x === u && y === v);
    const direct = route(start, goal, walkable);
    const path = direct && route(start, goal, clear, reservations, limit);
    const status = path ? 'Delivered' : !direct ? 'No route' :
      direct.length-1 > limit ? 'Time limit' : 'Deadlock';
    const track = path || [start];
    reservations.push(track);
    return {id, start, goal, path:track, status, arrival:path ? path.length-1 : null};
  });
}

export function simulate({closed = false, bay = 4, blocks = []} = {}) {
  const limit = 40;
  const excluded = new Set(blocks.map(p => p.join(',')));
  if (closed) excluded.add('6,4');
  const clear = (x,y) => lane(x,y) && !excluded.has(x + ',' + y);
  const robots = dispatch([
    {id:'01', start:[0,4], goal:[bay*4,4]},
    {id:'02', start:[0,1], goal:[16,1]},
    {id:'03', start:[16,7], goal:[0,7]}
  ], clear, limit);
  const delivered = robots.filter(r => r.arrival !== null).length;
  const duration = delivered < robots.length ? limit : Math.max(...robots.map(r => r.arrival));
  return {robots, duration, delivered, limit};
}

export function traceHash(run) {
  const step = {'1,0':'R', '-1,0':'L', '0,-1':'U', '0,1':'D', '0,0':'W'};
  return '#v1=' + run.robots.map(({path}) => {
    const origin = path[0].map(n => n.toString(36)).join('');
    return origin + path.slice(1).map(([x,y], i) =>
      step[(x - path[i][0]) + ',' + (y - path[i][1])]).join('');
  }).join('.');
}
