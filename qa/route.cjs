"use strict";
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const Q = require("../build/physics.js");
const route = JSON.parse(fs.readFileSync(path.join(__dirname, "route.json"), "utf8"));

// Both recordings contain only [button mask, fixed steps]. No state edits,
// time skips, scripted positions, or simulated contacts are used.
const returnRoute = [[2,12],[6,8],[2,69],[0,44],[2,12],[6,8],[2,36],[0,74],[2,1],[6,8],[2,95],[0,17],[2,12],[6,8],[2,27],[10,8],[2,55],[0,17],[2,12],[6,8],[2,99],[0,28],[2,12],[6,8],[2,76],[0,34],[2,12],[6,8],[2,64],[0,97],[2,12],[6,8],[2,27],[10,8],[2,40],[0,31],[2,12],[6,8],[2,27],[10,8],[2,41],[0,31],[2,12],[6,8],[2,27],[10,8],[2,45],[0,49],[2,12],[6,8],[2,81],[0,44],[2,100],[1,42],[5,8],[1,93],[0,17],[1,12],[5,8],[1,27],[9,8],[1,52],[0,17],[1,12],[5,8],[1,27],[9,8],[1,50],[0,42],[1,12],[5,8],[1,70],[0,77],[1,12],[5,8],[1,27],[9,8],[1,39],[0,37],[1,12],[5,8],[1,74],[0,51],[1,12],[5,8],[1,73],[0,34],[1,12],[5,8],[1,27],[9,8],[1,42],[0,50],[1,12],[5,8],[1,75],[0,48],[2,12],[6,8],[2,74],[0,38],[2,12],[6,8],[2,27],[10,8],[2,41],[0,31],[2,12],[6,8],[2,75],[0,52],[2,12],[6,8],[2,74],[0,36],[2,12],[6,8],[2,88],[0,73],[2,12],[6,8],[2,27],[10,8],[2,43],[0,28],[2,12],[6,8],[2,27],[10,8],[2,41],[0,31],[2,12],[6,8],[2,27],[10,8],[2,46],[0,48],[2,12],[6,8],[2,81],[0,44],[2,7]];

function close(a,b,eps=1e-8) {
  assert.ok(Math.abs(a-b)<=eps, "Expected "+a+" near "+b);
}
function hold(s,mask,n=1) {
  for (let j=0;j<n;j++) Q.step(s,mask);
}
function prefix(n) {
  const s=Q.make();
  for (const [mask,k] of route) {
    hold(s,mask,Math.min(k,n));
    n-=Math.min(k,n);
    if (!n) return s;
  }
  assert.fail("Recording does not contain this prefix");
}
function replay(commands,backtrack=false) {
  const s=Q.make(), contacts=[0], lights=[], switches=[];
  let carry=0, lockedAtDoor=false, jumps=0, narrowest=Infinity;
  for (const pair of commands) {
    assert.ok(Array.isArray(pair) && pair.length===2);
    const [mask,count]=pair;
    assert.ok(Number.isInteger(mask) && mask>=0 && mask<=15);
    assert.ok(Number.isSafeInteger(count) && count>=1 && count<=2000);
    for (let j=0;j<count;j++) {
      assert.equal(s.win,false,"The recording continues beyond the first win");
      const phase=s.phase, g=s.ground, t=s.tick, x=s.x, y=s.y, boat=s.platforms[7].x;
      const vx=s.vx, have=s.lights.map(l=>l.on);
      Q.step(s,mask);
      assert.equal(s.tick,t+1);
      assert.equal(s.deaths,0);
      assert.ok(s.x>=-1.425 && s.x<=49.775 && Math.abs(s.vx)<=5.2);
      assert.ok([s.x,s.y,s.vx,s.vy].every(Number.isFinite));
      if (phase!==s.phase) switches.push(s.tick);
      if (g>=0 && s.ground<0 && s.vy>0) jumps++;
      if (s.ground>=0) {
        const p=s.platforms[s.ground];
        assert.ok(p.p===-1 || p.p===s.phase);
        assert.ok(Math.abs(s.x-p.x)<=p.w/2+.25000001);
        close(s.y,p.y);close(s.vy,0);
        if (s.ground!==g) contacts.push(s.ground);
      }
      for (let i=1;i<s.platforms.length;i++) {
        const a=s.platforms[i-1], b=s.platforms[i];
        narrowest=Math.min(narrowest,b.x-a.x-(a.w+b.w)/2);
      }
      if (g===7 && s.ground===7 && vx===0 && mask===0) {
        close(s.x-x,s.platforms[7].x-boat);close(y,s.y);
        carry+=Math.abs(s.x-x);
      }
      s.lights.forEach((l,i)=>{
        assert.equal(typeof l.on,"boolean");
        if (have[i]) assert.ok(l.on,"A collected light turned off");
        if (!have[i] && l.on) lights.push({light:i+1,tick:s.tick});
      });
      if (backtrack && s.ground===11 && !s.lights[0].on && s.x>=Q.goal) {
        assert.ok(!s.win && s.lights[1].on && s.lights[2].on);
        if (s.x===49.775) lockedAtDoor=true;
      }
    }
  }
  assert.equal(s.cp,Q.checkpoint);
  assert.equal(s.ground,11);
  assert.equal(s.win,true);
  assert.ok(Math.abs(s.x-Q.goal)<=.48);
  assert.ok(narrowest>=.525-1e-8);
  assert.ok(carry>.35,"No meaningful motion while standing on the ferry");
  assert.equal(lights.length,3);
  if (backtrack) {
    assert.ok(lockedAtDoor);
    assert.deepEqual(lights.map(z=>z.light),[2,3,1]);
    assert.deepEqual(contacts,[0,1,2,3,4,5,6,7,8,9,10,11,10,9,8,7,6,5,4,3,2,3,4,5,6,7,8,9,10,11]);
  } else {
    assert.equal(jumps,11);
    assert.equal(switches.length,4);
    assert.deepEqual(contacts,Array.from({length:12},(_,i)=>i));
    assert.deepEqual(lights.map(z=>z.light),[1,2,3]);
  }
  const final=JSON.stringify(s);
  hold(s,15,60);
  assert.equal(JSON.stringify(s),final,"Input moved the completed world");
  return {win:s.win,ticks:s.tick,seconds:s.tick/Q.hz,deaths:s.deaths,foot:[s.x,s.y],
    checkpoint:s.cp,contacts,jumps,switches,lights,carryMeters:+carry.toFixed(4),
    minimumGap:+narrowest.toFixed(4),...(backtrack?{lockedAtDoor}: {})};
}

function jumpTests() {
  const s=Q.make();
  hold(s,4);
  let peak=s.y;
  while (s.ground===-1 && s.tick<200) {
    hold(s,4); peak=Math.max(peak,s.y);
  }
  const contact=s.tick;
  assert.equal(s.ground,0);
  close(peak,9.4*9.4/(2*20.8),.0003);
  hold(s,4,130);assert.equal(s.ground,0);close(s.y,0);
  for (const delta of [14,15]) {
    const b=Q.make();
    hold(b,4);
    hold(b,0,contact-delta-2);
    hold(b,4);
    assert.equal(b.tick,contact-delta);
    hold(b,0,delta);
    assert.equal(b.tick,contact);
    if (delta===14) {assert.equal(b.ground,-1);close(b.vy,9.4);}
    else {assert.equal(b.ground,0);close(b.vy,0);}
  }
  for (const delta of [12,13]) {
    const b=Q.make();
    while (b.ground===0 && b.tick<80) hold(b,2);
    assert.equal(b.ground,-1);
    const departure=b.tick;
    hold(b,0,delta-1);
    hold(b,4);
    assert.equal(b.tick,departure+delta);
    assert.equal(b.vy>0,delta===12);
  }
  const full=Q.make();
  hold(full,2,16);close(full.vx,5.2);
  const x=full.x;
  hold(full,6);
  const arrival=Math.ceil((9.4+Math.sqrt(9.4**2-2*20.8*.35))/20.8*120);
  for(let i=1;i<arrival;i++) hold(full,2);
  assert.equal(full.ground,1);
  close(full.x-x,arrival*5.2/120);
  const latch=Q.make();
  hold(latch,8,60);assert.equal(latch.phase,1);
  hold(latch,0);hold(latch,8,40);assert.equal(latch.phase,0);
  hold(latch,1,180);close(latch.x,-1.425);
  return {peakMeters:peak,sameHeightTouchdownTick:contact,runSpeed:full.vx,
    lateJumpAcceptedThrough:12,bufferedPressAcceptedThrough:14,heldButtonsOnce:true};
}

function recoveryTests() {
  const events=[];
  for (const [frame,platform,cp,lit] of [[263,2,0,1],[799,6,5,2]]) {
    const s=prefix(frame);
    assert.equal(s.ground,platform);
    assert.equal(s.cp,cp);
    const lamps=s.lights.map(l=>l.on);
    assert.equal(lamps.filter(Boolean).length,lit);
    hold(s,8);
    assert.equal(s.ground,-1);
    assert.ok(s.vy<0);
    while (!s.deaths && s.tick-frame<200) hold(s,8);
    assert.equal(s.deaths,1);assert.equal(s.ground,cp);
    assert.equal(s.phase,cp===0?0:1);
    close(s.x,s.platforms[cp].x);close(s.y,s.platforms[cp].y);
    close(s.vx,0);close(s.vy,0);
    assert.deepEqual(s.lights.map(l=>l.on),lamps);
    events.push({from:platform,to:s.ground,kept:lit,delayTicks:s.tick-frame});
    hold(s,8,240);
    assert.equal(s.deaths,1);
    assert.equal(s.ground,cp);
    assert.deepEqual(s.lights.map(l=>l.on),lamps);
  }
  const ferry=prefix(940);
  assert.equal(ferry.ground,7);close(ferry.vx,0);
  const x=ferry.x;
  hold(ferry,0,480);
  assert.equal(ferry.ground,7);close(ferry.x,x);
  return events;
}

assert.equal(Q.hz,120);
assert.equal(Q.checkpoint,5);
assert.equal(Q.goal,48.2);
assert.notEqual(Q.make().platforms[7],Q.make().platforms[7]);
assert.notEqual(Q.make().lights[0],Q.make().lights[0]);
const normal=replay(route);
assert.deepEqual(replay(route),normal);
const backtrack=replay(returnRoute,true);
const timing=jumpTests();
const recovery=recoveryTests();
// Delay the start through one complete shuttle cycle. All jump and phase
// timings stay fixed. Only the final walk up to the doorway may take longer.
const ferrySweep={startDelays:480,exactLengthWins:0,maxExtraDoorTicks:0};
for (let lag=0;lag<480;lag++) {
  const s=Q.make();
  hold(s,0,lag);
  for (const [mask,n] of route) hold(s,mask,n);
  if (s.win) ferrySweep.exactLengthWins++;
  let extra=0;
  while (!s.win && extra<40) { hold(s,2); extra++; }
  assert.ok(s.win && s.deaths===0);
  ferrySweep.maxExtraDoorTicks=Math.max(ferrySweep.maxExtraDoorTicks,extra);
}
console.log(JSON.stringify({normal,backtrack,timing,recovery,ferrySweep,verified:true},null,2));
