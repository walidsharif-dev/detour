import test from 'node:test';
import assert from 'node:assert/strict';
import { dispatch, lane, route, simulate, traceHash } from './engine.mjs';

function collisionFree(robots, limit) {
  const at = (r, t) => r.path[Math.min(t, r.path.length - 1)];
  const same = ([x,y],[u,v]) => x === u && y === v;
  for (let t=0; t<=limit; t++) {
    for (const [i, a] of robots.entries()) {
      for (const b of robots.slice(i+1)) {
        assert.ok(!same(at(a,t), at(b,t)), 'Cell occupied twice at t=' + t);
        if (t) assert.ok(!(same(at(a,t), at(b,t-1)) && same(at(a,t-1), at(b,t))), 'Head-on swap at t=' + t);
      }
    }
  }
}

test('A* finds the four-move route, six-move detour and unreachable goal on a 5 × 3 grid', () => {
  const blocked = new Set();
  const grid = (x,y) => x>=0 && x<5 && y>=0 && y<3 && !blocked.has(x+','+y);
  const job = {id:'01',start:[0,0],goal:[4,0]};
  assert.equal(route(job.start,job.goal,grid).length-1,4);
  blocked.add('2,0');
  assert.equal(route(job.start,job.goal,grid).length-1,6);
  blocked.add('3,0');
  blocked.add('4,1');
  assert.equal(route(job.start,job.goal,grid),null);
  assert.equal(dispatch([job],grid)[0].status,'No route');
});

test('An intersection forces one vehicle to yield for exactly one tick', () => {
  const fleet = dispatch([
    {id:'a', start:[0,1],goal:[2,1]},
    {id:'b', start:[1,0],goal:[1,2]}
  ], (x,y)=>x>=0 && x<3 && y>=0 && y<3);
  assert.deepEqual(fleet.map(r=>r.arrival),[2,3]);
  collisionFree(fleet,40);
});

test('Opposite directions on a narrow lane require a passing loop', () => {
  const jobs = [{id:'a', start:[0,0],goal:[4,0]}, {id:'b', start:[5,0],goal:[1,0]}];
  const fleet = dispatch(jobs, (x,y)=>x>=0 && x<6 && (y===0 || y===1),12);
  assert.deepEqual(fleet.map(r=>r.arrival),[4,6]);
  collisionFree(fleet,12);
  const stuck = dispatch(jobs, (x,y)=>x>=0 && x<6 && y===0,12);
  assert.equal(stuck[1].status,'Deadlock');
  collisionFree(stuck,12);
  const timeout = dispatch(jobs, (x,y)=>x>=0 && x<6 && y===0,3);
  assert.equal(timeout[0].status,'Time limit');
  collisionFree(timeout,3);
});

test('Default closure adds six seconds with the same vehicles, bays and deadline', () => {
  const open = simulate(), closed = simulate({closed:true});
  assert.deepEqual(open.robots.map(r=>r.arrival),[16,16,16]);
  assert.deepEqual(closed.robots.map(r=>r.arrival),[22,16,16]);
  assert.equal(closed.duration-open.duration,6);
  assert.equal(open.limit,closed.limit);
  assert.equal(closed.delivered,3);
  assert.equal(traceHash(open),'#v1=04RRRRRRRRRRRRRRRR.01RRRRRRRRRRRRRRRR.g7LLLLLLLLLLLLLLLL');
  assert.equal(traceHash(closed),'#v1=04RRRRUUURRRRDDDRRRRRRRR.01RRRRRRRRRRRRRRRR.g7LLLLLLLLLLLLLLLL');
  assert.deepEqual(closed,simulate({blocks:[[6,4]]}));
  collisionFree(closed.robots,closed.limit);
});

test('Reassignment, stopped vehicles and congestion preserve occupancy and trace bounds', () => {
  const layouts = [[],[[6,1],[6,4]],[[1,1],[0,2]],[[6,4],[6,7]],[[2,7],[6,1],[10,7],[14,1]]];
  for (const blocks of layouts) for (const bay of [1,2,3,4]) {
    const run = simulate({bay,blocks});
    collisionFree(run.robots,run.limit);
    assert.deepEqual(run.robots[0].goal,[4*bay,4]);
    for (const {path,start,goal,arrival} of run.robots) {
      assert.deepEqual(path[0],start);
      if (arrival!==null) assert.deepEqual(path.at(-1),goal);
      for (const [x,y] of path) {
        assert.ok(lane(x,y));
        assert.ok(!blocks.some(([u,v])=>x===u && y===v));
      }
    }
    assert.match(traceHash(run),/^#v1=04[RLUDW]{0,40}\.01[RLUDW]{0,40}\.g7[RLUDW]{0,40}$/);
  }
  const sealed = simulate({blocks:[[1,1],[0,2]]});
  assert.equal(sealed.robots[1].status,'No route');
  assert.equal(sealed.delivered,2);
  assert.equal(sealed.duration,40);
});

test('A bay that another robot will cross cannot be occupied permanently too early', () => {
  const grid = (x, y) => x >= 0 && x <= 2 && y >= 0 && y <= 1;
  const crossing = [[[0, 0], [0, 0], [1, 0], [2, 0]]];
  // The bay at (1, 0) is free at t=1 but reserved at t=2.
  assert.equal(route([1, 1], [1, 0], grid, crossing, 2), null);
  const path = route([1, 1], [1, 0], grid, crossing, 3);
  assert.equal(path.length - 1, 3);
  assert.deepEqual(path.at(-1), [1, 0]);
  collisionFree([{path}, {path: crossing[0]}], 3);
});
