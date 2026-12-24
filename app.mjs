import { simulate, lane, traceHash } from './engine.mjs';
const dColours = ['#5bceff','#ffc570','#70ead3'];
const dX = x => 96 + 48*x;
const dY = y => 56 + 48*y;
const dRoute = path => path.map(([x,y]) => `${dX(x)},${dY(y)}`).join(' ');
const dClock = t => `00:00:${String(Math.floor(t)).padStart(2,'0')}`;
const dTimes = (n,f) => Array.from({length:n},(_,i)=>f(i)).join('');

// Draw everything locally. The light strips, water and container stacks are
// fixed to the map so the moving vehicles remain easy to track while stepping.
function dPlan(){
  const fine = (x,y,w,h,fill) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${fill}"/>`;
  const box = (x,y,w,h,colour) => `<g transform="translate(${x} ${y})">
    ${fine(3,4,w,h,'#020914')}${fine(0,0,w,h,colour)}${fine(1,1,w-2,h-2,'url(#dt-rib)')}
    <path d="M0 ${h}V0H${w}" stroke="#e6f1ff" opacity=".32" fill="none"/>
    ${fine(3,3,4,1,'#b4c4cc')}</g>`;
  const lights = (x,y,n) => `<g transform="translate(${x} ${y})">${dTimes(n,i=>`
    <circle cx="${i*48}" r="21" fill="url(#dt-glow)"/><rect x="${i*48-2}" y="-1" width="4" height="2.5" fill="#ffcf89"/>`)}</g>`;
  const hull = (x,y) => `<g transform="translate(${x} ${y})">
    <path d="M0 -16H169Q190 -12 202 0Q190 12 169 16H0L-6 9V-9Z" fill="#101e2b" stroke="#457088" stroke-width="2"/>
    ${fine(15,-13,13,26,'#90a8af')}${fine(10,-8,14,16,'#516777')}${fine(11,-3,7,6,'#263643')}
    ${dTimes(12,i=> box(36+(i%6)*23,-11+12*Math.floor(i/6),20,9,['#876747','#2d485a','#395870'][i%3]))}
    <circle cx="184" cy="0" r="2" fill="#ffe6b0"/><circle cx="184" cy="0" r="20" fill="url(#dt-glow)"/>
    </g>`;
  const yard = (n) => {
    const x = 119+(n%4)*192, y=127+Math.floor(n/4)*144;
    const colour = ['#284864','#364d62','#83583f','#37636d','#28455e','#29445f','#5e5448','#445770'];
    return `<g transform="translate(${x} ${y})">
      <rect width="146" height="98" stroke="#344553" fill="#0d1722" rx="3"/>
      ${dTimes(9,i=> (13*i+29*n)%17 < 3 ? '' : box(8+(i%3)*45,9+24*Math.floor(i/3),39,16,colour[(i+3*n+i*n)%8]))}
      <path d="M8 84H94" stroke="#597388" stroke-dasharray="5 5" stroke-width="3"/>
      <text x="138" y="90" font-family="monospace" font-weight="bold" font-size="15" text-anchor="end" fill="#8397a8">${n<4?'A':'B'}0${n%4+1}</text>
    </g>`;
  };
  const strip = dTimes(3,i=>`M96 ${104+144*i}h768`)+dTimes(5,i=>`M${96+192*i} 104v288`);
  return `<defs>
    <radialGradient id="dt-water"><stop stop-color="#163f5c"/><stop offset="1" stop-color="#06111f"/></radialGradient>
    <radialGradient id="dt-glow"><stop stop-color="#ffbd63" stop-opacity=".57"/><stop offset="1" stop-color="#ffab40" stop-opacity="0"/></radialGradient>
    <pattern id="dt-rib" patternUnits="userSpaceOnUse" width="4" height="4">${fine(0,0,1.5,4,'#06172866')}</pattern>
    <pattern id="dt-waves" patternUnits="userSpaceOnUse" width="137" height="73">
      ${dTimes(40,i=>fine(i*31%137,i*29%73,3+i*7%19,.65,'#5784af33'))}
    </pattern>
    <filter id="dt-blur" x="-50%" y="-50%" width="200%" height="200%" color-interpolation-filters="sRGB"><feGaussianBlur stdDeviation="5"/></filter>
    </defs>
    ${fine(0,0,960,496,'url(#dt-water)')}${fine(0,0,960,496,'url(#dt-waves)')}
    ${dTimes(11,i=>`<path d="M${20+i*7} -10C${7+i*7} 100 ${45+i*8} 174 ${20+i*7} 310S${51+i*7} 416 ${10+i*7} 506" stroke="#478fc8" opacity=".13" fill="none"/>`)}
    ${hull(172,38)}${hull(553,38)}<g transform="rotate(180 480 248)">${hull(372,38)}</g>
    <rect x="55" y="64" width="850" height="368" fill="#121e2b" rx="9" stroke="#486074" stroke-width="2"/>
    ${lights(96,65,17)}${lights(96,431,17)}
    <path d="${strip}" stroke-linecap="round" fill="none" stroke="#273b4d" stroke-width="34"/>
    <path d="${strip}" stroke-linecap="round" fill="none" stroke="#091829" stroke-width="30"/>
    <path d="${strip}" stroke="#51708e" stroke-width="1.5" opacity=".75" stroke-dasharray="5 6"/>
    ${dTimes(8,yard)}
    <g font-size="14" font-weight="bold" font-family="monospace" fill="#9ab3c9" letter-spacing="2">
      <text x="63" y="467">17 × 9  /  PIER 06</text>
      <text x="896" y="467" text-anchor="end">1 CELL = 1 SEC</text>
    </g>`;
}

function dDraw(run, baseline, blocked, canEdit) {
  const cells = [];
  for(let x=0;x<=16;x++) for(let y=1;y<=7;y++) if(lane(x,y)) cells.push([x,y]);
  const line = (path,c,attr='') => `<polyline points="${dRoute(path)}" fill="none" stroke="${c}" stroke-linecap="round" stroke-linejoin="round" ${attr}/>`;
  return `<g aria-hidden="true">
    ${baseline.robots.map(r=>line(r.path,'#b1c8da','stroke-width="3" stroke-dasharray="3 10" opacity=".52"')).join('')}
    <g filter="url(#dt-blur)">${run.robots.map((r,i)=>line(r.path,dColours[i],'stroke-width="9" opacity=".6"')).join('')}</g>
    ${[2,1,0].map(i=>{
      const r=run.robots[i], c=dColours[i];
      return `${line(r.path,c,'stroke-width="4"')}
        <g transform="translate(${dX(r.goal[0])} ${dY(r.goal[1])})">
        <circle fill="#0a1729" stroke="${c}" stroke-width="3" r="13"/>
        <path d="M-5 5V-6H6V0H-4" fill="${c}" stroke="${c}" stroke-width="2"/></g>`;
    }).join('')}
    ${blocked.map(([x,y])=>`<g transform="translate(${dX(x)} ${dY(y)})">
      <circle r="21" fill="#ff563b" opacity=".18"/><rect x="-14" y="-14" width="28" height="28" rx="5" fill="#782c26" stroke="#ff8568" stroke-width="2"/>
      <path d="M-7 -7L7 7M7 -7L-7 7" stroke="#ffac95" stroke-width="4"/></g>`).join('')}
    ${run.robots.map((r,i)=>`<g id="dt-car${i}">
      <circle r="21" fill="${dColours[i]}" opacity=".6" filter="url(#dt-blur)"/>
      <rect x="-20" y="-15" width="40" height="30" rx="7" fill="${dColours[i]}" stroke="#07111c" stroke-width="3"/>
      <path d="M-13 -14h8m10 0h8M-13 14h8m10 0h8" stroke="#091526" stroke-width="5"/>
      <text text-anchor="middle" y="6" fill="#041220" font-family="monospace" font-size="18" font-weight="bold">${r.id}</text>
    </g>`).join('')}</g>
    ${cells.filter(canEdit).map(([x,y])=>`<rect class="dt-tap" x="${dX(x)-23}" y="${dY(y)-23}" width="46" height="46" rx="6" data-cell="${x},${y}">
      <title>${blocked.some(([u,v])=>u===x&&v===y)?'Open':'Close'} (${x}, ${y})</title></rect>`).join('')}`;
}

export function mount(root) {
  const q = sel => root.querySelector(sel);
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const initial = new URLSearchParams(location.search).get('closed') === '1';
  let blocked = initial ? [[6,4]] : [];
  let run, baseline, time, last, playing, frame, cars;
  const bay = () => Number(q('#dt-bay').value);
  const protectedCell = ([x,y]) => (y===4 && (x===0 || x===bay()*4)) || ((x===0 || x===16) && (y===1 || y===7));
  root.innerHTML = `<div class="dt-layout">
    <section class="dt-screen" aria-label="Dispatch table">
      <div class="dt-banner"><span><i></i>Terminal 06</span><span id="dt-count"></span><span id="dt-time"></span></div>
      <svg id="dt-map" viewBox="0 0 960 496" role="img" aria-labelledby="dt-title dt-desc">
        <title id="dt-title">Three automated vehicles at the container terminal</title>
        <desc id="dt-desc"></desc>${dPlan()}<g id="dt-overlays"></g>
      </svg>
      <div class="dt-transport">
        <input id="dt-seek" min="0" max="40" value="0" step="1" type="range" aria-label="Simulation time in seconds"/>
        <div class="dt-row">
          <button id="dt-play" type="button">Play</button>
          <button id="dt-step" type="button" title="Advance 1 simulated second">Step +1s</button>
          <button id="dt-replay" type="button">Replay</button>
          <select id="dt-speed" aria-label="Playback speed">${[.5,1,2,4].map(n=>`<option value="${n}" ${n===2?'selected':''}>${n}×</option>`).join('')}</select>
        </div>
        <p>Tap a lane to block or reopen it. Each edit starts a fresh shift.</p>
      </div>
    </section>
    <section class="dt-side" aria-label="Route controls">
      <div class="dt-row"><label for="dt-bay">Robot 01 · destination</label>
      <select id="dt-bay">${[1,2,3,4].map(i=>`<option value="${i}" ${i===4?'selected':''}>Bay 0${i}</option>`).join('')}</select></div>
      <div class="dt-row"><button id="dt-block" class="primary" type="button"></button><button type="button" id="dt-reset">Reset</button></div>
      <details><summary>Edit a lane by coordinate</summary>
        <div class="dt-row"><select id="dt-list" aria-label="Lane coordinates"></select><button id="dt-edit" aria-label="Toggle selected lane closure" type="button">Toggle</button></div>
      </details>
      <div aria-live="polite" aria-atomic="true" id="dt-report"></div>
      <a class="dt-art" id="dt-art">Turn this run into art</a>
    </section>
  </div>
  <details class="dt-method"><summary>How the fleet chooses a route</summary>
    <p>Each cell takes one simulated second to cross. A* searches the grid using the remaining horizontal and vertical distance as a lower bound. Vehicles reserve cells in number order and can wait, but cannot swap cells head-on or share space. Parking holds a bay until the 40-second deadline.</p>
    <p>“No route” means the lane network is cut. “Deadlock” means a route exists alone but the reservation order cannot fit it into this shift. Try reopening a junction. The comparison uses exactly the same destinations with all lanes open. Playback speed changes only how quickly you see the shift.</p>
  </details>`;
  const centre = p => p[0]===6 && p[1]===4;
  const toggle = p => {
    if (protectedCell(p)) return;
    const idx = blocked.findIndex(c=>c[0]===p[0]&&c[1]===p[1]);
    if (idx<0) blocked.push(p); else blocked.splice(idx,1);
    plan();
  };
  function draw() {
    const done = run.robots.filter(r=>r.arrival!==null && time>=r.arrival).length;
    q('#dt-count').textContent = `${done}/3 delivered`;
    q('#dt-time').textContent = dClock(time);
    q('#dt-seek').value = String(Math.floor(time));
    q('#dt-step').disabled = time>=run.duration;
    q('#dt-play').textContent = playing ? 'Pause' : 'Play';
    run.robots.forEach(({path},i)=>{
      const t=Math.min(time,path.length-1);
      const [x,y]=path[Math.floor(t)], [u,v]=path[Math.ceil(t)];
      const f=t-Math.floor(t);
      cars[i].setAttribute('transform',`translate(${dX(x+(u-x)*f)} ${dY(y+(v-y)*f)})`);
    });
  }
  function tick(now) {
    if (!playing || !root.isConnected) return;
    // The first animation frame can be stamped earlier than the click that
    // started playback. Never sample the path before its first position.
    const dt = Math.max(0, Math.min(100, now-last))/1000;
    last=Math.max(last,now);
    time=Math.min(run.duration,time+dt*Number(q('#dt-speed').value));
    if (time>=run.duration) playing=false;
    draw();
    if(playing) frame=requestAnimationFrame(tick);
  }
  function play(on, t) {
    cancelAnimationFrame(frame);
    time=t;
    playing=on;
    last=performance.now();
    draw();
    if(playing) frame=requestAnimationFrame(tick);
  }
  function plan() {
    blocked=blocked.filter(p=>!protectedCell(p));
    run=simulate({bay:bay(),blocks:blocked});
    baseline=simulate({bay:bay()});
    const shut=blocked.some(centre);
    q('#dt-block').textContent = shut ? 'Reopen the lane' : 'Close the lane';
    q('#dt-overlays').innerHTML = dDraw(run,baseline,blocked,p=>!protectedCell(p));
    cars=run.robots.map((_,i)=>q('#dt-car'+i));
    const list=q('#dt-list'), before=list.value;
    list.replaceChildren();
    for(let y=1;y<=7;y++) for(let x=0;x<=16;x++) {
      if (!lane(x,y) || protectedCell([x,y])) continue;
      const label = blocked.some(([u,v])=>u===x&&v===y) ? 'Closed':'Open';
      list.add(new Option(`(${x}, ${y}) · ${label}`,`${x},${y}`));
    }
    list.value=Array.from(list.options).some(o=>o.value===before)?before:'6,4';
    q('#dt-seek').max=String(run.duration);
    const summary=run.delivered===3 ? `${run.duration} s · ${run.duration===baseline.duration?'On time':'+'+(run.duration-baseline.duration)+' s'}` : `${run.delivered}/3 delivered`;
    const eta=r=>r.arrival===null?r.status:dClock(r.arrival);
    q('#dt-report').innerHTML = `<div class="dt-result"><span>Forecast</span><strong>${summary}</strong></div>
      <p>All lanes open · ${baseline.delivered}/3 in ${baseline.duration} s</p>
      <table><thead><tr><th>Robot</th><th>Open</th><th>This run</th></tr></thead><tbody>
      ${run.robots.map((r,i)=>`<tr><th scope="row" style="color:${dColours[i]}">● ${r.id}</th><td>${eta(baseline.robots[i])}</td><td>${eta(r)}</td></tr>`).join('')}
      </tbody></table>`;
    q('#dt-desc').textContent = `${blocked.length} closed cells. ` + run.robots.map(r=>`Robot ${r.id} from ${r.start} to ${r.goal}, ${eta(r)}.`).join(' ');
    q('#dt-art').href='../lightwake/'+traceHash(run);
    play(!reduced,0);
  }
  q('#dt-map').addEventListener('click',e=>{
    const p=e.target.closest('[data-cell]')?.dataset.cell;
    if(p) toggle(p.split(',').map(Number));
  });
  q('#dt-edit').onclick=()=>toggle(q('#dt-list').value.split(',').map(Number));
  q('#dt-block').onclick=()=>toggle([6,4]);
  q('#dt-bay').onchange=plan;
  q('#dt-play').onclick=()=>play(!playing,time>=run.duration?0:time);
  q('#dt-step').onclick=()=>play(false,Math.min(run.duration,Math.floor(time)+1));
  q('#dt-replay').onclick=()=>play(true,0);
  q('#dt-seek').oninput=e=>play(false,Number(e.target.value));
  q('#dt-reset').onclick=()=>{
    blocked=[];q('#dt-bay').value='4';q('#dt-speed').value='2';plan();
  };
  plan();
}
