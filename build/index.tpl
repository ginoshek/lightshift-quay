<!doctype html>
<html lang="zh-Hans">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<meta name="color-scheme" content="light">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'unsafe-inline'; script-src 'unsafe-inline'; img-src data: blob:; base-uri 'none'; form-action 'none'; connect-src 'none'">
<title>潮灯港 · Lightshift Quay</title>
<style>
:root{--deep:#102f40;--cream:#fff7db;--sun:#ffd461;--ri:clamp(12px,2.5vw,40px);font-family:system-ui,"PingFang SC","Microsoft YaHei",sans-serif;color:var(--deep);font-variant-numeric:tabular-nums}
*{box-sizing:border-box}body{margin:0;overscroll-behavior:none;overflow:hidden;user-select:none;-webkit-user-select:none;touch-action:none}button{font:inherit;color:inherit;cursor:pointer;border:0;-webkit-tap-highlight-color:transparent;touch-action:none}button:focus-visible,input:focus-visible{outline:3px solid white;outline-offset:4px}
#harbor{position:fixed;inset:0;isolation:isolate;background:#74c4df;overflow:hidden}
#dawn,#night{position:absolute;inset:0;background:linear-gradient(#73c7e6 0%,#b8e7eb 30%,#ffe9bb 58%,#f5cea0)}#night{background:linear-gradient(#29456c,#635f98 30%,#f5aa8d 65%,#c78884);opacity:0;transition:opacity 480ms}
#orb{position:absolute;right:20%;top:21%;width:clamp(58px,8vw,126px);aspect-ratio:1;background:#fff7cf;border-radius:50%;box-shadow:0 0 0 16px #fff5bc38,0 0 0 38px #fff5bc26,0 0 70px 52px #fff6c462;transition:.42s}
.moon #orb{box-shadow:0 0 0 10px #bcf0ff1c,0 0 55px 20px #c9e6ff4a;background:#ecedff;transform:scale(.83)}.moon #night{opacity:1}
#world{display:block;position:absolute;inset:0;width:100%;height:100%;outline:none}
#hud{position:absolute;inset:max(var(--ri),env(safe-area-inset-top)) max(var(--ri),env(safe-area-inset-right)) auto max(var(--ri),env(safe-area-inset-left));display:flex;justify-content:space-between;gap:8px;align-items:center;pointer-events:none}
.logo,.console,#signals,.stack,#controls,#tools,.keys{display:flex;align-items:center}.logo{gap:12px;isolation:isolate}.logo>div:last-child{text-shadow:0 1px 10px #ffe7b6b0}.logo{padding-right:10px;position:relative}.logo:before{content:"";position:absolute;inset:-6px -7px;border-radius:9px;background:linear-gradient(90deg,#ebf7ed33,#ecfdf369);backdrop-filter:blur(9px);z-index:-1}.moon .logo:before{background:#09294161}.moon .logo>div:last-child{text-shadow:0 2px 7px #1f2a61}.insignia{background:#d55537;width:46px;height:48px;display:grid;place-items:center;color:var(--cream);clip-path:polygon(0 0,100% 0,100% 100%,50% 86%,0 100%)}
h1{letter-spacing:.17em;font-size:clamp(21px,2.1vw,32px);line-height:1.05;margin:0 0 5px;font-weight:850}.logo small{display:block;font-size:10px;font-weight:780;line-height:1;letter-spacing:.12em}.moon .logo,.moon #distance{color:white}
.console{justify-content:center;gap:7px;padding:7px 15px;border-radius:40px;color:var(--cream);background:#0b3344ee;box-shadow:0 3px 0 #05354930}
#phase{width:27px;height:27px;display:grid;place-items:center;border-radius:100%;color:#162e48;background:var(--sun)}
#phaseName{font-size:14px;font-weight:800}#signals{gap:3px;margin-left:2px;border-left:1px solid #fdf8e161;padding-left:9px}
#signals .off{color:#94b0b6}#signals .on{color:#ffcd52;filter:drop-shadow(0 0 4px #ffc12a80)}#fraction{font-size:14px;font-weight:700}
#tools{gap:8px;pointer-events:auto}.stack{gap:16px}.tool{background:#fffcebde;border-radius:50%;width:42px;height:42px;display:grid;place-items:center;border:1px solid #13394c27;box-shadow:0 2px 0 #12343f29}.tool:hover,#go:hover{background:white}
svg{display:block;width:24px;height:24px;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}
#path{position:absolute;bottom:max(var(--ri),env(safe-area-inset-bottom));left:max(var(--ri),env(safe-area-inset-left));width:clamp(175px,25vw,370px);color:white;pointer-events:none}
#caption{display:flex;gap:10px;justify-content:space-between;align-items:center;font-size:14px;font-weight:700;letter-spacing:.04em;text-shadow:0 2px 6px #0d344e}
#track{position:relative;background:#0b314e8f;border-radius:6px;margin:13px 3px 5px;height:5px}#track i,#track b{position:absolute;top:50%;border-radius:2px;transform:translate(-50%,-50%) rotate(45deg);width:8px;height:8px;background:var(--deep);border:1px solid #fff0be}
#track i.on{background:#ffaf31}#track b{width:12px;height:12px;border-radius:50%;background:#f8faf6;left:0;border:2px solid #13374c}#line{height:100%;border-radius:9px;width:0;background:var(--cream)}
#lesson{position:absolute;top:calc(var(--ri) + 78px);left:50%;transform:translateX(-50%);text-align:center;font-weight:750;font-size:clamp(14px,1.65vw,21px);background:#fff8e6ee;padding:9px 19px;border-radius:8px;max-width:94vw;box-shadow:0 2px 6px #132f481a;white-space:nowrap;pointer-events:none;transition:opacity .18s}#lesson:empty{opacity:0;visibility:hidden}
.keys{position:absolute;bottom:var(--ri);right:var(--ri);gap:8px;background:#0c3445db;color:white;padding:9px 14px;border-radius:12px;font-size:13px;font-weight:650;pointer-events:none}kbd{font:650 13px/1.2 system-ui;color:var(--deep);background:var(--cream);border-radius:5px;min-width:22px;padding:4px 6px;text-align:center;box-shadow:0 2px 0 #8ba8b2}.keys i{width:1px;height:18px;background:#c8e6e03b;margin:0 4px}
#controls{display:none;position:absolute;left:max(13px,env(safe-area-inset-left));right:max(13px,env(safe-area-inset-right));bottom:max(16px,env(safe-area-inset-bottom));justify-content:space-between;align-items:flex-end;pointer-events:none}#controls div{display:flex;gap:9px;align-items:flex-end}
#controls button{pointer-events:auto;display:grid;place-items:center;width:clamp(54px,13vw,84px);height:clamp(54px,13vw,84px);background:#10394ed9;color:#fff7df;border:1px solid #fff3d6a8;border-radius:50%;font-weight:800;font-size:15px;box-shadow:0 4px 0 #09273988}
#controls button[data-bit="4"]{background:#ffd058;color:#183448;transform:translateY(-11px)}#controls button.held{opacity:.77;box-shadow:inset 0 3px 3px #0e2e47aa}#controls svg{width:32px;height:32px}#change svg{width:22px;height:22px}
#sheet{position:absolute;inset:0;background:#0b283d80;display:grid;place-items:center;z-index:5;padding:14px}
article{background:var(--cream);width:min(400px,96vw);max-height:94dvh;overflow:auto;touch-action:pan-y;border-radius:19px;box-shadow:0 16px 60px #00182040;padding:clamp(18px,3vw,32px)}
article h2{font-size:27px;margin:8px 0}article p{margin:8px 0 18px;line-height:1.7;font-size:15px}article small{letter-spacing:.15em;font-weight:750;color:#ad4927}#go{background:var(--sun);border-radius:10px;padding:13px 22px;font-weight:740;width:100%}#reset{margin-top:7px;width:100%;background:transparent;padding:10px;font-size:14px}#reset:hover{text-decoration:underline}#watch{background:#17455b;color:#fff8dd;border-radius:10px;padding:11px 14px;font-weight:730;width:100%;margin-top:9px}
#demo{position:absolute;top:calc(var(--ri) + 63px);left:var(--ri);border-radius:7px;padding:6px 12px;font-size:13px;background:#103247d9;color:white;font-weight:700}
@media(max-height:560px){#demo{top:50px;font-size:12px;padding:5px 7px}}
@media(max-width:520px){#demo{top:69px;font-size:12px;padding:5px 7px}.logo{padding-right:1px}}
[hidden]{display:none!important}
@media(pointer:coarse),(max-width:740px){#controls{display:flex}.keys{display:none}#path{bottom:max(calc(env(safe-area-inset-bottom) + 114px),12%);left:50%;transform:translateX(-50%);width:170px}#caption{font-size:12px}#track{margin-top:7px}#hud{align-items:start}.stack{gap:8px}.tool{width:38px;height:38px}.logo small{font-size:8px}.logo{gap:7px}.insignia{height:38px;width:34px}h1{font-size:21px}#phaseName{display:none}.console{padding:6px 10px;gap:4px}#signals{padding-left:5px;gap:1px}#signals svg{width:19px}.tool svg{width:20px}#lesson{font-size:14px;white-space:normal;width:max-content;top:max(calc(env(safe-area-inset-top) + 73px),14.5%)}}
@media(max-width:520px){.insignia,#help{display:none}.stack{gap:6px}#tools{gap:4px}.console{padding:6px 9px}.logo small{font-size:7px;letter-spacing:.07em}h1{font-size:19px}#lesson{max-width:91vw}#controls button{font-size:13px}}
@media(max-height:560px){#controls button{height:54px;width:54px;font-size:13px}#controls button[data-bit="4"]{transform:translateY(-3px)}#path{bottom:9px;width:24vw;left:50%}#hud{top:8px}.logo small{display:none}.insignia{height:33px}#lesson{font-size:12px;padding:6px 12px;top:52px}#track{margin-top:6px}article h2{font-size:22px;margin:3px 0}article p{font-size:14px;margin:6px 0;line-height:1.5}#go,#reset{padding:9px}}
@media(max-height:560px) and (min-width:741px) and (pointer:fine){#path{left:var(--ri);transform:none}.keys{padding:7px;gap:4px;font-size:12px}}
</style>
</head>
<body>
<div id="harbor">
<div id="dawn"></div><div id="night"></div><div id="orb"></div>
<canvas id="world" aria-label="海港信使跳台游戏，方向键移动，空格跳，X 切换日月"></canvas>
<div id="hud"><div class="logo"><div class="insignia" id="stamp"></div><div><h1>潮灯港</h1><small>LIGHTSHIFT QUAY</small></div></div>
<div class="stack"><div class="console"><div id="phase"></div><span id="phaseName"></span><div id="signals"></div><span id="fraction">0/3</span></div><div id="tools">
<button id="help" class="tool" aria-label="玩法说明" title="玩法说明">?</button>
<button id="pause" class="tool" aria-label="暂停" title="暂停（P）"></button>
<button id="restart" class="tool" aria-label="重新开始" title="重新开始（R）"></button></div></div></div>
<button id="demo" hidden>停止回放</button><div id="lesson" role="status" aria-live="polite"></div>
<div id="path"><div id="caption"><span id="district">起航码头</span><span id="distance"></span></div><div id="track"><div id="line"></div><i></i><i></i><i></i><b id="spot"></b></div></div>
<div class="keys"><kbd>←</kbd><kbd>→</kbd> 移动 <i></i><kbd>空格</kbd> 跳跃 <i></i><kbd>X</kbd> 切日月</div>
<div id="controls"><div><button data-bit="1" aria-label="向左"></button><button data-bit="2" aria-label="向右"></button></div><div><button id="change" data-bit="8" aria-label="切换日月"></button><button data-bit="4" aria-label="跳跃">跳跃</button></div></div>
<div id="sheet" role="dialog" aria-labelledby="title" aria-modal="true" hidden><article><small id="overtitle"></small><h2 id="title"></h2><p id="note"></p><button id="go">继续</button><button id="watch">观看按键回放</button><button id="reset">重新开始</button></article></div>
</div>
<script>
'use strict';
const THREE=(()=>{const exports={};
/*~THREE~*/
return exports})();
</script>
<script>
'use strict';
/*~PHYSICS~*/
/*~COURIER~*/
/*~SCENE~*/
const DEMO_ROUTE=/*~ROUTE~*/;
/*~GAME~*/
</script>
</body>
</html>
