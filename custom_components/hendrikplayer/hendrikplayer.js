const gradientParts = {
  start: ["Begin", "#230d3a"], middle: ["Midden", "#08091d"], end: ["Einde", "#082e48"],
  glowLeft: ["Gloed links", "#653ba7"], glowRight: ["Gloed rechts", "#10b7ae"],
  text: ["Tekst", "#f4f4ff"], controls: ["Bediening", "#ffffff"],
  stations: ["Zenders-knop", "#183643"], volume: ["Bediening BG", "#302846"], textOutline: ["txt-outline", "#000000"],
};
const gradientKeys = Object.keys(gradientParts);
const backgroundOptions = ["start","middle","end","glowLeft","glowRight","text","controls","volume","stations","lines","lp"];
const backgroundLabel = key => gradientParts[key]?.[0] ?? (key === "lines" ? "Lines" : "LP");
const defaults = Object.fromEntries(Object.entries(gradientParts).map(([key, [, color]]) => [
  key, {color, brightness: 0, opacity: 100, rotate: false, speed: 6},
]));
Object.assign(defaults.controls,{volumeOpacity:100});
Object.assign(defaults, {
  lines: {color: "#ffffff", brightness: 100, opacity: 3.53, width: 1, rotate: false, speed: 6},
  lp: {color: "#88bbcc", brightness: 100, opacity: 100, width: 1, rotate: false, speed: 6},
  glow: {color: "#b4a1ed", brightness: 0, intensity: 0},
  border: {color: "#b4a1ed", brightness: 0, width: 1},
});
const presets = ["#ffffff", "#151515", "#ff5252", "#ff982f", "#ffe052", "#66d66c", "#42d9d4", "#568cff", "#ad7bff", "#ff75b2"];
const escape = value => String(value ?? "").replace(/[&<>"']/g, char => ({
  "&":"&amp;", "<":"&lt;", ">":"&gt;", '"':"&quot;", "'":"&#39;",
})[char]);
const icon = (name, title = "") => `<ha-icon icon="mdi:${name}" title="${escape(title)}" aria-hidden="true"></ha-icon>`;
const heading = '<svg width="26" height="26" viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M22 18.5V22h-3.5l-7.9-7.9a6 6 0 0 1-7.7-7.7L6.5 10 10 6.5 6.4 2.9a6 6 0 0 1 7.7 7.7z"/></svg>';

const css = `
  .sliders .rotation-options { display:flex; flex-wrap:wrap; align-items:center; gap:8px 16px; }
  .sliders .rotation-options label { display:inline-flex; align-items:center; gap:6px; cursor:pointer; font-size:12px; }
  .sliders [data-outline-mode] { appearance:none; width:17px; height:17px; margin:0; flex:none; border:1px solid #aeb0b6; border-radius:50%; display:grid; place-content:center; cursor:pointer; }
  .sliders [data-outline-mode]:checked { background:#b6b6b6; border-color:#b6b6b6; }
  .sliders [data-outline-mode]:checked::after { content:""; width:7px; height:4px; border:solid #181818; border-width:0 0 2px 2px; transform:translateY(-1px) rotate(-45deg); }

  .player .copy :is(.state,.station,.track) { -webkit-text-stroke:1px var(--style-textOutline); paint-order:stroke fill; }
  .player .controls { grid-template-columns:clamp(34px,10%,48px) minmax(0,1fr) repeat(2,clamp(24px,6%,36px)) clamp(52px,19%,96px); }
  .player .controls [data-volume-slider] { box-sizing:border-box; width:100%; min-width:0; margin:0; padding:0 6px; }

  .style-body .sliders .heading { column-gap:9px; }
  .style-body .sliders .heading span:last-child { white-space:nowrap; font-variant-numeric:tabular-nums; }
  .player .turntable > .arm { background:none; border:0; box-shadow:none; border-radius:0; }
  .style-body .layout { grid-template-columns:minmax(0,min(34%,140px)) minmax(0,1fr); align-items:start; }
  .style-body .color-side { grid-template-columns:minmax(0,1fr); }
  .style-body .wheel { display:block; box-sizing:border-box; min-width:0; width:100%; max-width:100%; height:auto; aspect-ratio:1/1; align-self:start; }
  .style-body .color-side > *, .style-body .sliders { min-width:0; max-width:100%; box-sizing:border-box; }
  .style-body .color-side input[type=color] { flex:0 0 25px; }
  .style-body .palette button { min-width:0; width:100%; box-sizing:border-box; }

  :host{display:block;color:var(--primary-text-color,#ececf7);font:inherit}
  [hidden]{display:none!important}
  button,input,select{font:inherit;color:inherit}
  button{cursor:pointer;border:1px solid #ffffff35;border-radius:9px;background:#ffffff13;padding:7px 10px}
  button:disabled{opacity:.5;cursor:default}
  button:focus-visible,input:focus-visible,select:focus-visible{outline:2px solid #b6b6b6;outline-offset:2px}
  ha-icon{--mdc-icon-size:19px;vertical-align:middle}
  ha-card{overflow:hidden;border-radius:24px;color:var(--style-text)}
  .player{background:repeating-linear-gradient(135deg,var(--style-lines) 0 var(--line-width),transparent var(--line-width) 7px),
    radial-gradient(ellipse at 11% 10%,var(--left-glow),transparent 63%),
    radial-gradient(ellipse at 86% 57%,var(--right-glow),transparent 65%),
    linear-gradient(116deg,var(--style-start),var(--style-middle) 50%,var(--style-end))}
  .deck{display:flex;align-items:center;gap:12px;padding:18px;min-height:110px}
  .track{flex:1;min-width:0}.track strong{display:block;font-size:clamp(16px,4vw,27px);overflow-wrap:anywhere}
  .track span{display:block;font-size:12px;opacity:.85;overflow-wrap:anywhere}
  .cover{width:clamp(42px,15%,88px);aspect-ratio:1;object-fit:cover;border:var(--border-width) solid var(--style-border);
    box-shadow:0 0 var(--cover-glow-size) var(--style-glow);border-radius:8px;box-sizing:border-box}
  .turntable{position:relative;width:clamp(70px,24%,132px);aspect-ratio:1;flex:none}
  .record{position:absolute;inset:0;border-radius:50%;border:var(--lp-width) solid var(--style-lp);overflow:hidden;
    background:repeating-radial-gradient(circle,#111624 0 2px,#252b3a 3px 4px);animation:spin 15s linear infinite paused}
  .playing .record{animation-play-state:running}
  .record img,.record:after{position:absolute;inset:30%;width:40%;height:40%;border-radius:50%;object-fit:cover}
  .record:not(.with-cover):after{content:"";background:var(--style-lp)}
  @keyframes spin{to{transform:rotate(360deg)}}
  .arm{position:absolute;right:3%;top:0;width:19%;height:68%;min-height:0;padding:0;border-radius:10px;
    transform:rotate(25deg);transform-origin:top;background:linear-gradient(90deg,#27292d,#696c72,#35373a);border:1px solid #ffffff55}
  .arm:after{content:"";position:absolute;bottom:0;left:-18%;width:136%;height:26%;background:#999da5;border-radius:4px}
  .controls{display:flex;flex-wrap:wrap;gap:5px;align-items:center;padding:9px;background:var(--volume-tint)}
  .controls button{color:var(--style-controls)}.controls button:last-child{margin-left:auto;background:var(--style-stations)}
  .controls input{width:clamp(46px,15%,112px);min-width:0}
  dialog{width:min(490px,calc(100vw - 24px));max-height:calc(100vh - 24px);max-height:calc(100dvh - 24px);box-sizing:border-box;overflow:auto;
    overscroll-behavior-y:contain;
    border:1px solid #555555;border-radius:15px;background:#202020;color:#f2f2f2;padding:14px}
  dialog::backdrop{background:#09090977}
  .header,.row,.tabs,.segments,.actions{display:flex;align-items:center;gap:7px}
  .header{justify-content:space-between;margin-bottom:12px}
  .style{--dialog-top:12px;--visible-top:clamp(12px,var(--dialog-top),max(12px,calc(100vh - 120px)));
    --visible-top:clamp(12px,var(--dialog-top),max(12px,calc(100dvh - 120px)));
    left:clamp(12px,var(--dialog-left,12px),max(12px,calc(100vw - var(--popup-width) - 12px)));
    top:var(--visible-top);max-height:calc(100vh - var(--visible-top) - 12px);
    max-height:calc(100dvh - var(--visible-top) - 12px)}
  @media (max-height:540px){.style{--visible-top:clamp(12px,var(--dialog-top),25vh);--visible-top:clamp(12px,var(--dialog-top),25dvh)}}
  dialog > .header{position:sticky;top:0;z-index:1;background:#202020}
  .style { --popup-width:520px; --popup-surface:#15182a; --popup-text:#f3edff; --popup-muted:#d8c8f8; --popup-border:#4d4469; --popup-accent:#b4a1ed;
    width:min(var(--popup-width),calc(100vw - 24px)); padding:16px; border-color:var(--popup-border); border-radius:16px;
    background:var(--popup-surface); color:var(--popup-text); }
  .style::backdrop { background:#08071166; }
  .style > .header { gap:12px; background:var(--popup-surface); }
  .style > .header button { padding:1px 6px; border:0; border-radius:0; background:transparent; font:inherit; font-size:22px; }
  .style-body > .tabs { gap:4px; border-bottom:1px solid var(--popup-border); margin:10px 0 12px; }
  .style-body > .tabs button { flex:1; min-width:0; padding:8px 12px; border:0; border-bottom:2px solid transparent;
    border-radius:0; color:var(--popup-muted); background:transparent; font-weight:600; }
  .style-body > .tabs button[aria-selected=true] { border-bottom-color:var(--popup-accent); color:var(--popup-text); }
  .style-body > .tabs button:focus-visible { outline:2px solid var(--popup-accent); outline-offset:-2px; }
  .style .segments button { min-width:0; padding:5px 10px; border:1px solid transparent; border-radius:7px; background:transparent; color:var(--popup-muted); font-size:12px; }
  .style .segments button[aria-pressed=true] { border-color:var(--popup-accent); background:#30264a; color:var(--popup-text); }
  .style .stop { gap:12px; margin-bottom:12px; color:var(--popup-muted); font-size:12px; }
  .style .stop select { flex:0 1 min(68%,240px); }
  .style .stop select, .style .row input:not([type=color]) { background:#20243a; border-color:#5c507b; color:var(--popup-text); }
  .style .stop select { border-radius:7px; }
  .style .row input:not([type=color]) { border-radius:5px; padding:4px; font-size:12px; }
  .style .row input[type=color] { border:1px solid #5c507b; border-radius:4px; }
  .style .layout { gap:clamp(10px,4vw,20px); }
  .style .sliders { gap:10px; padding:10px; border-color:#423857; border-radius:10px; background:#191d30; color:var(--popup-muted); }
  .style input[type=range] { accent-color:var(--popup-accent); }
  .style .palette button { border-radius:3px; }
  @media (any-pointer:fine){.style header{cursor:move;user-select:none}}
  .header button{padding:4px 8px}.header strong{font-size:16px}
  .tabs,.segments{margin-bottom:10px}.tabs button,.segments button{flex:1}
  [aria-pressed=true],[aria-selected=true]{background:#3a3a3a;border-color:#c9c9c9}
  .stop{display:flex;align-items:center;justify-content:space-between;gap:10px;margin-bottom:10px}
  .layout{display:grid;grid-template-columns:minmax(85px,140px) minmax(0,1fr);gap:12px}
  .color-side,.sliders{display:grid;align-content:start;gap:8px;min-width:0}
  .sliders{border:1px solid #4b4b4b;border-radius:9px;padding:9px;background:#282828}
  .sliders label{display:grid;gap:4px}
  .sliders .heading{display:flex;align-items:center;justify-content:space-between;gap:5px;font-size:12px}
  .sliders ha-icon{--mdc-icon-size:15px}
  input[type=range]{accent-color:#b6b6b6;margin:0;width:100%}
  .wheel{aspect-ratio:1;width:100%;border-radius:50%;position:relative;padding:0;touch-action:none;cursor:crosshair;
    background:radial-gradient(circle closest-side,#fff,transparent),conic-gradient(from 90deg,red,yellow,lime,cyan,blue,magenta,red)}
  .wheel:after{content:"";position:absolute;left:var(--x,50%);top:var(--y,50%);transform:translate(-50%,-50%);width:10px;height:10px;
    border:2px solid white;border-radius:50%;background:var(--pick);box-shadow:0 0 2px black;pointer-events:none}
  .row input:not([type=color]),.stop select{min-width:0;max-width:100%;flex:1;background:#303030;border:1px solid #555555;border-radius:6px;padding:6px}
  input[type=color]{width:30px;height:28px;padding:0;background:transparent;border:0}
  .palette{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:4px}
  .palette button{padding:0;aspect-ratio:1;border-radius:4px}
  .actions{justify-content:flex-end;flex-wrap:wrap;margin-top:10px}
  .stations{display:grid;grid-template-columns:repeat(auto-fit,minmax(72px,1fr));gap:7px}
  .station-tile{position:relative;display:grid;place-items:center;min-height:70px;gap:4px;cursor:grab;overflow-wrap:anywhere;font-size:12px}
  .station-tile img{width:37px;height:37px;object-fit:contain;pointer-events:none}
  .dragged{opacity:.55}.target{outline:2px solid #b6b6b6}
  output{display:block;min-height:1em;margin-top:6px;font-size:12px}
  .deck { box-sizing:border-box; height:168px; padding:16px 18px; display:grid; align-items:center; grid-template-columns:minmax(0,1fr) minmax(90px,36%); gap:14px; color:var(--style-text); font-family:Inter,system-ui,sans-serif; background:transparent; } .deck.with-cover { grid-template-columns:minmax(0,1fr) minmax(0,24%) minmax(0,27%); gap:clamp(7px,2vw,14px); } .with-cover .turntable { grid-column:3; grid-row:1; } .album-cover { width:min(100%,104px); aspect-ratio:1; box-sizing:border-box; border:var(--border-width) solid var(--style-border); object-fit:cover; justify-self:center; border-radius:7px; grid-column:2; grid-row:1; box-shadow:0 0 16px 3px color-mix(in srgb,var(--style-glow) var(--glow-opacity),transparent),0 6px 16px #080817a8; } .copy { min-width:0; white-space:normal; }  .state { display:flex; align-items:center; gap:7px; color:var(--style-text); font-size:10px; font-weight:750; letter-spacing:.09em; text-transform:uppercase; } .state i { width:7px; height:7px; flex:none; border-radius:50%; background:#7b7394; }  .playing .state i { background:#71eee7; box-shadow:0 0 0 3px #71eee72e,0 0 10px #71eee772; }  .station,.track { overflow:hidden; overflow-wrap:anywhere; display:-webkit-box; -webkit-box-orient:vertical; -webkit-line-clamp:2; } .station { margin-top:7px; font-size:clamp(21px,3vw,30px); font-weight:750; line-height:1.06; letter-spacing:-.035em; }  .track { margin-top:6px; color:var(--style-text); font-size:12px; line-height:1.35; }  .turntable { width:min(100%,110px); aspect-ratio:1; justify-self:center; position:relative; }  .record { height:100%; display:grid; place-items:center; border-radius:50%; box-shadow:0 0 0 var(--lp-width) color-mix(in srgb,color-mix(in srgb,color-mix(in srgb,var(--style-lp) var(--restyle-black-accent-brightness,100%),black) 65.1%,transparent) var(--restyle-black-accent-opacity,100%),transparent),0 0 22px color-mix(in srgb,color-mix(in srgb,color-mix(in srgb,var(--style-lp) var(--restyle-black-accent-brightness,100%),black) 25.1%,transparent) var(--restyle-black-accent-opacity,100%),transparent),0 8px 16px #080817a8; background:conic-gradient(from 15deg,transparent 8%,color-mix(in srgb,color-mix(in srgb,color-mix(in srgb,var(--style-lp) var(--restyle-black-accent-brightness,100%),black) 41.96%,transparent) var(--restyle-black-accent-opacity,100%),transparent) 19%,transparent 32%,transparent 53%,color-mix(in srgb,color-mix(in srgb,color-mix(in srgb,var(--style-lp) var(--restyle-black-accent-brightness,100%),black) 34.51%,transparent) var(--restyle-black-accent-opacity,100%),transparent) 65%,transparent 79%), repeating-radial-gradient(circle,#121525 0 2px,#343851 2px 3px,#191d31 3px 4px); } .playing .record { animation-play-state:running; }  .label { width:44%; aspect-ratio:1; display:grid; place-items:center; overflow:hidden; border-radius:50%; background:#c7b3f2; color:#212239; box-shadow:0 0 0 calc(2 * var(--lp-width)) color-mix(in srgb,color-mix(in srgb,color-mix(in srgb,var(--style-lp) var(--restyle-black-accent-brightness,100%),black) 54.9%,transparent) var(--restyle-black-accent-opacity,100%),transparent); font-size:12px; font-weight:800; } .label img { width:100%; height:100%; object-fit:cover; }  #deck { pointer-events:auto; } .arm { position:absolute; top:0; right:-8px; width:20px; height:52%; transform-origin:50% 8%; transform:rotate(22deg); pointer-events:none; --arm-edge:#292929; --arm-face:#555; --arm-rim:#3b3b3b; --arm-pivot:#666; --arm-tip:#454545; } .arm.light { --arm-edge:#888; --arm-face:#e5e5e5; --arm-rim:#a9a9a9; --arm-pivot:#f5f5f5; --arm-tip:#c9c9c9; } .arm-edit,.arm-needle { position:absolute; left:0; width:100%; padding:0; border:0; cursor:pointer; pointer-events:auto; } .arm-edit { top:0; height:100%; background:linear-gradient(90deg,var(--arm-edge),var(--arm-face),var(--arm-rim)) center / 4px 100% no-repeat; } .arm-edit::before { content:''; position:absolute; top:-3px; left:4px; width:12px; height:12px; border-radius:50%; background:radial-gradient(circle,var(--arm-pivot),var(--arm-face) 65%,var(--arm-edge)); } .arm-needle { bottom:-5px; height:21px; background:none; } .arm-needle::after { content:''; position:absolute; bottom:5px; left:6px; width:8px; height:13px; border-radius:2px; background:var(--arm-tip); }  @keyframes compact-spin { to { transform:rotate(360deg); } }  @media (prefers-reduced-motion: reduce) { .playing .record { animation-play-state:paused; } } .record { animation:compact-spin 20s linear infinite paused; } .playing .record { animation-play-state:running; } @media (prefers-reduced-motion:reduce){.playing .record{animation-play-state:paused}} .record .label img { position:static; inset:auto; border-radius:0; } .record:after,.arm:after { content:none!important; } .controls { display:grid; grid-template-columns:clamp(34px,10%,48px) repeat(6,minmax(0,1fr)) repeat(2,clamp(22px,6%,36px)) clamp(52px,19%,96px); padding:0; gap:0; min-height:54px; } .controls button { min-width:0; padding:0; height:34px; margin:0 2px; color:var(--style-text); font-size:12px; font-weight:700; background:color-mix(in srgb,var(--style-controls) 9%,transparent); } .controls button[aria-pressed=true] { background:color-mix(in srgb,var(--style-controls) 30%,transparent); border-color:#ffffffb8; } .controls [data-play] { width:32px; border-radius:50%; justify-self:center; } .controls [data-step] { border:0; background:none; } .controls [data-station-open] { width:100%; min-height:54px; border:0; border-radius:0; margin:0; font-size:11px; background:color-mix(in srgb,var(--style-stations) 45%,transparent); } .controls ha-icon { --mdc-icon-size:16px; } .stations { grid-template-columns:repeat(4,minmax(0,1fr)); } .stations button { aspect-ratio:1; position:relative; overflow:hidden; padding:0; min-height:0; border:0; border-radius:12px; background:#303030; color:white; } .stations button img { position:absolute; inset:0; width:100%; height:100%; object-fit:cover; pointer-events:none; } .stations button span { position:absolute; inset:auto 0 0; padding:4px 2px; font-size:11px; background:#101010d9; overflow:hidden; text-overflow:ellipsis; white-space:nowrap; }
    .player .controls [data-volume-slider] {
    appearance:none; height:26px; background:transparent;
    --volume-track-bg:color-mix(in srgb,#767676 calc(var(--volume-slider-opacity,1) * 100%),transparent);
  }
  .player .controls [data-volume-slider]::-webkit-slider-runnable-track {
    height:6px; border-radius:999px;
    background:linear-gradient(to right,var(--style-controls) 0 var(--volume-position,0%),var(--volume-track-bg) var(--volume-position,0%) 100%);
  }
  .player .controls [data-volume-slider]::-webkit-slider-thumb {
    appearance:none; width:15px; height:15px; margin-top:-4.5px; border:none; border-radius:50%; background:var(--style-controls);
  }
  .player .controls [data-volume-slider]::-moz-range-track { height:6px; border-radius:999px; background:var(--volume-track-bg); }
  .player .controls [data-volume-slider]::-moz-range-progress { height:6px; border-radius:999px; background:var(--style-controls); }
  .player .controls [data-volume-slider]::-moz-range-thumb { width:15px; height:15px; border:none; border-radius:50%; background:var(--style-controls); }
  .player .controls [data-step] { color:var(--style-controls); }
  .player .controls [data-step]:hover:not(:disabled) { background:color-mix(in srgb,var(--style-controls) 18%,transparent); }
  .player .controls :is([data-volume-slider],[data-step]):focus-visible { outline-color:var(--style-controls); }
`;

const shared = new WeakMap();
function connect(hass, listener) {
  const connection = hass.connection;
  let state = shared.get(connection);
  if (!state) {
    state = {listeners: new Set(), data: null, error: null};
    shared.set(connection, state);
    connection.subscribeMessage(data => {
      state.data = data;
      state.error = null;
      for (const receive of state.listeners) receive(data);
    }, {type: "hendrikplayer/subscribe"}).catch(error => {
      state.error = error;
      for (const receive of state.listeners) receive(null,error);
    });
  }
  state.listeners.add(listener);
  if (state.data || state.error) listener(state.data,state.error);
  return () => state.listeners.delete(listener);
}

function colorHsl(hex) {
  const [r,g,b] = [1,3,5].map(index => parseInt(hex.slice(index,index + 2),16) / 255);
  const max = Math.max(r,g,b), min = Math.min(r,g,b);
  const d = max - min, light = (max + min) / 2;
  const hue = !d ? 0 : max === r ? (g-b)/d : max === g ? (b-r)/d+2 : (r-g)/d+4;
  return [(hue + 6) % 6 * 60, d ? d / (1 - Math.abs(2 * light - 1)) * 100 : 0, light * 100];
}

function wheelHex(hue,saturation) {
  const channel = n => {
    const k = (n + hue/60) % 6;
    return Math.round(255 * (1 - saturation * Math.max(0,Math.min(k,4-k,1)))).toString(16).padStart(2,"0");
  };
  return "#" + [5,3,1].map(channel).join("");
}

function dragList(container, move, columns = () => 1, dropTarget) {
  let source;
  const tile = event => event.target.closest("[data-index]");
  container.addEventListener("dragstart", event => {
    const item = tile(event);
    if (!item) return;
    source = Number(item.dataset.index);
    item.classList.add("dragged");
    event.dataTransfer.setData("text/plain", String(source));
    event.dataTransfer.effectAllowed = "move";
  });
  container.addEventListener("dragover", event => {
    const item = dropTarget ? dropTarget(event) : tile(event);
    if (source === undefined || !item) return;
    event.preventDefault();
    container.querySelector(".target")?.classList.remove("target");
    item.classList.add("target");
    event.dataTransfer.dropEffect = "move";
  });
  const cleanup = () => {
    for (const item of container.querySelectorAll(".target,.dragged")) item.classList.remove("target","dragged");
    source = undefined;
  };
  container.addEventListener("drop", event => {
    const item = dropTarget ? dropTarget(event) : tile(event);
    if (source === undefined || !item) return;
    event.preventDefault();
    const from = source, to = Number(item.dataset.index);
    cleanup();
    if (from !== to) move(from,to);
  });
  container.addEventListener("dragend",cleanup);
  container.addEventListener("keydown",event => {
    if (!event.altKey || !tile(event)) return;
    const step = {ArrowLeft:-1,ArrowRight:1,ArrowUp:-columns(),ArrowDown:columns()}[event.key];
    if (!step) return;
    const from = Number(tile(event).dataset.index), to = from + step;
    if (to < 0 || to >= container.children.length) return;
    event.preventDefault();
    move(from,to);
    container.querySelector(`[data-index="${to}"]`)?.focus();
  });
}

class StationEditor extends HTMLElement {
  connectedCallback() {
    if (this.shadowRoot) return;
    this.attachShadow({mode:"open"}).innerHTML = `<style>${css}
      .form{display:grid;gap:6px}.form label{display:grid;gap:3px}
      .form input{box-sizing:border-box;width:100%;background:#292929;border:1px solid #575757;border-radius:6px;padding:7px}
      .list{display:grid;gap:8px;margin:9px 0}
      .station-toolbar{display:grid;grid-template-columns:30px minmax(0,1fr) 34px 34px;gap:4px;align-items:center}
      .station-toolbar button{min-width:0}
      .station-toolbar .station-name{display:flex;align-items:center;gap:10px;min-height:44px;text-align:left;background:var(--secondary-background-color,#282936);border:0;border-bottom:1px solid var(--divider-color,#605672);border-radius:6px 6px 0 0}
      .station-name span{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
      .station-name img{width:23px;height:23px;border-radius:4px;object-fit:contain;flex:none}
      .station-toolbar [data-handle],.station-toolbar [data-edit],.station-toolbar [data-delete]{border:0;background:transparent;padding:5px 0;min-height:36px;color:var(--secondary-text-color,#bfb5d0)}
      .station-toolbar [data-handle]{cursor:grab}.station-toolbar [data-handle]:active{cursor:grabbing}
      .station-toolbar button:hover,.station-toolbar button[aria-expanded=true]{color:var(--primary-text-color,#f4f4f4);background:var(--secondary-background-color,#353535)}
      .station-row .form{margin-inline-start:34px}
      .station-row .form{margin:5px 0 9px 34px;padding:10px;border:1px solid #575757;border-radius:8px}
      .form input:focus-visible,.form button:focus-visible,.station-toolbar button:focus-visible{outline-color:#a9a9a9}
      .form .row{flex-wrap:wrap}
    </style>
    <div class="list"></div>
    <div data-new-form hidden><form class="form"><label>Naam<input name="name" required maxlength="80"></label>
      <label>Stream-URL<input name="stream" required maxlength="2048"></label>
      <label>Logo-URL<input name="icon" maxlength="2048" placeholder="Optioneel"></label>
      <div class="row"><button type="submit">Toevoegen</button><button type="button" data-new>Sluiten</button></div></form></div>
    <div class="actions"><button type="button" data-add>Zender toevoegen</button><button type="button" data-reload>Lijst opnieuw laden</button>
      <button type="button" data-save disabled>Zenderlijst opslaan</button></div><output role="status"></output>`;
    const root = this.shadowRoot;
    this.list = root.querySelector(".list");
    this.form = root.querySelector("form");
    this.newForm = root.querySelector("[data-new-form]");
    this.status = root.querySelector("output");
    this.saveButton = root.querySelector("[data-save]");
    this.form.onsubmit = event => {
      event.preventDefault();
      const row = Object.fromEntries([...new FormData(this.form)].map(([key,value]) => [key,value.trim()]));
      if (!row.name || !row.stream) return;
      if (this.index === undefined) this.draft.push(row);
      else this.draft[this.index] = row;
      this.changed();
      this.select();
    };
    root.querySelector("[data-new]").onclick = () => this.select();
    root.querySelector("[data-add]").onclick = () => this.select(undefined,true);
    root.querySelector("[data-reload]").onclick = () => this.reset();
    this.saveButton.onclick = () => this.save();
    dragList(this.list,(from,to) => {
      const [station] = this.draft.splice(from,1);
      this.draft.splice(to,0,station);
      this.changed();
      this.select();
    },() => 1,event => event.target.closest(".station-row")?.querySelector("[data-index]"));
    this.reset();
  }
  set hass(value) {
    this._hass = value;
    if (this._connection === value.connection && this.unsubscribe) return;
    this.unsubscribe?.();
    this._connection = value.connection;
    this.unsubscribe = connect(value,(data,error) => {
      this.latest = data;
      if (!this.list) return;
      if (error) this.status.textContent = "Gedeelde zenderlijst is niet beschikbaar.";
      else if (!this.dirty && !this.saving && data.station_revision !== this.revision) this.reset();
      else if (!this.saving && data.station_revision !== this.revision) {
        this.status.textContent = "De centrale lijst is gewijzigd. Laad de lijst opnieuw vóór je opslaat.";
      }
    });
  }
  disconnectedCallback() { this.unsubscribe?.(); this.unsubscribe = undefined; }
  reset() {
    if (!this.list || this.saving) return;
    this.draft = (this.latest?.stations ?? []).map(row => ({...row}));
    this.revision = this.latest?.station_revision;
    this.dirty = false;
    this.saveButton.disabled = true;
    this.status.textContent = this.latest ? "" : "Zenderlijst laden…";
    this.render();
    this.select();
  }
  changed() {
    this.dirty = true;
    this.saveButton.disabled = this.revision === undefined || !this._hass?.user?.is_admin || this.saving;
    this.status.textContent = "Concept gewijzigd.";
    this.render();
  }
  render() {
    this.newForm.append(this.form);
    const canEdit = Boolean(this._hass?.user?.is_admin);
    this.list.innerHTML = this.draft.map((row,index) => {
      const name = escape(row.name);
      const logo = row.icon ? `<img alt="" src="${escape(row.icon)}" draggable="false">` : icon("radio");
      return `<div class="station-row"><div class="station-toolbar">
        <button type="button" data-handle data-index="${index}" draggable="${canEdit}" aria-label="Verplaats ${name}" title="Sleep of gebruik Alt + pijltjestoets" ${canEdit ? "" : "disabled"}>${icon("drag-horizontal")} </button>
        <button type="button" class="station-name" data-edit aria-expanded="false">${logo}<span>${name}</span></button>
        <button type="button" data-delete aria-label="Verwijder ${name}" title="Verwijder uit concept" ${canEdit ? "" : "disabled"}>${icon("close")}</button>
        <button type="button" data-edit aria-expanded="false" aria-label="Bewerk ${name}" title="Bewerken">${icon("pencil")}</button>
      </div></div>`;
    }).join("");
    [...this.list.children].forEach((item,index) => {
      for (const button of item.querySelectorAll("[data-edit]")) button.onclick = () => this.select(this.index === index ? undefined : index);
      item.querySelector("[data-delete]").onclick = () => {
        this.draft.splice(index,1);
        this.changed();
        this.select();
        this.list.children[Math.min(index,this.list.children.length - 1)]?.querySelector(".station-name").focus();
      };
      const image = item.querySelector("img");
      if (image) image.onerror = () => { image.hidden = true; image.insertAdjacentHTML("afterend",icon("radio")); };
    });
    this.shadowRoot.querySelector("[data-add]").disabled = !canEdit;
  }
  select(index,adding = false) {
    this.index = index;
    const row = this.draft[index];
    const selected = row && this.list.children[index];
    for (const control of this.list.querySelectorAll("[data-edit]")) {
      control.setAttribute("aria-expanded",String(control.closest(".station-row") === selected));
    }
    this.newForm.hidden = !adding || Boolean(selected);
    (selected || this.newForm).append(this.form);
    for (const key of ["name","stream","icon"]) this.form.elements[key].value = row?.[key] ?? "";
    this.form.querySelector("[type=submit]").textContent = row ? "Bijwerken in concept" : "Toevoegen";
    const canEdit = Boolean(this._hass?.user?.is_admin);
    for (const key of ["name","stream","icon"]) this.form.elements[key].readOnly = !canEdit;
    this.form.querySelector("[type=submit]").disabled = !canEdit;
  }
  async save() {
    this.saving = true;
    for (const el of this.form.elements) el.disabled = true;
    this.saveButton.disabled = true;
    this.list.inert = true;
    try {
      this.latest = await this._hass.callWS({type:"hendrikplayer/stations",stations:this.draft,revision:this.revision});
      this.dirty = false;
    } catch (error) {
      this.status.textContent = error.message || "Opslaan van de zenders is mislukt.";
    } finally {
      this.saving = false;
      for (const el of this.form.elements) el.disabled = false;
      this.list.inert = false;
      if (this.dirty) this.saveButton.disabled = false;
      else {
        this.reset();
        this.status.textContent = "Zenderlijst centraal opgeslagen.";
      }
    }
  }
}
customElements.define("hendrikplayer-station-editor",StationEditor);

class HendrikPlayerEditor extends HTMLElement {
  setConfig(config) { this.config = config; this.updateEditor(); }
  set hass(hass) {
    this._hass = hass;
    this.updateEditor();
  }
  updateEditor() {
    if (!this.config || !this._hass) return;
    if (!this.shadowRoot) {
      this.attachShadow({mode:"open"}).innerHTML = `<style>${css}details{margin-top:14px}summary{cursor:pointer;padding:7px 0}</style>
        <ha-selector></ha-selector><details><summary>Radiozender beheren</summary><hendrikplayer-station-editor></hendrikplayer-station-editor></details>`;
      const selector = this.shadowRoot.querySelector("ha-selector");
      selector.selector = {entity:{filter:[{domain:"media_player"}]}};
      selector.label = "Mediaspeler";
      selector.addEventListener("value-changed",event => {
        if (event.detail.value === this.config.entity) return;
        this.dispatchEvent(new CustomEvent("config-changed",{
          detail:{config:{...this.config,entity:event.detail.value}},bubbles:true,composed:true,
        }));
      });
    }
    const selector = this.shadowRoot.querySelector("ha-selector");
    selector.hass = this._hass;
    selector.value = this.config.entity || "";
    this.shadowRoot.querySelector("hendrikplayer-station-editor").hass = this._hass;
  }
}
customElements.define("hendrikplayer-card-editor",HendrikPlayerEditor);

const specs = {
  brightness: ["Brightness",0,100,1,"%"],
  opacity: ["Opacity",0,100,1,"%"],
  volumeOpacity: ["Volume slider BG opacity",0,100,1,"%"],
  speed: ["Rotation speed",1,30,1," rpm"],
  width: ["Line width",0.5,6,0.5," px"],
  intensity: ["Glow intensity",-100,100,1,"%"],
};
const rotateIcon = '<svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true"><path d="M18.5 18.5A8.5 8.5 0 1 1 20 9" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/><path d="m16.5 8.1 5.3-2.2-.5 5.8z" fill="currentColor"/></svg>';

class HendrikPlayerCard extends HTMLElement {
  static getConfigElement() { return document.createElement("hendrikplayer-card-editor"); }
  static getStubConfig(hass) {
    return {entity:Object.keys(hass?.states ?? {}).find(id => id.startsWith("media_player.")) ?? ""};
  }
  getCardSize() { return 3; }
  setConfig(config) {
    this.config = config;
    if (!this.shadowRoot) this.render();
    this.updatePlayer();
  }
  set hass(hass) {
    this._hass = hass;
    if (this.isConnected && !this.unsubscribe && this.shadowRoot) this.subscribe();
    this.updatePlayer();
  }
  connectedCallback() {
    if (this._hass && this.shadowRoot && !this.unsubscribe) this.subscribe();
    this.updatePlayer();
  }
  disconnectedCallback() {
    this.unsubscribe?.();
    this.unsubscribe = undefined;
    cancelAnimationFrame(this.frame);
    this.frame = undefined;
    this.previous = undefined;
  }
  subscribe() {
    this.unsubscribe = connect(this._hass,(data,error) => {
      if (error) {
        this.status("HendrikPlayer-opslag is niet beschikbaar.");
        return;
      }
      const stationChange = data.station_revision !== this.data?.station_revision;
      this.data = data;
      if (stationChange) { this.renderStations(); this.updatePlayer(); }
      this.refreshStyleEditor();
      this.applyStyles();
      this.animate();
    });
  }
  render() {
    this.tab = "bg";
    this.backgroundPart = "start";
    this.editOutline = false;
    this.imagePart = "glow";
    this.phases = {};
    this.pendingStyles = {};
    try { this.presets = JSON.parse(localStorage.getItem("hendrikplayer/presets") ?? localStorage.getItem("player-black/presets")); } catch {}
    if (!Array.isArray(this.presets) || this.presets.length !== 10 || !this.presets.every(color => /^#[0-9a-f]{6}$/i.test(color))) {
      this.presets = [...presets];
    }
    this.attachShadow({mode:"open"}).innerHTML = `<style>${css}</style><ha-card>
      <div class="player"><div class="deck">
        <div class="copy"><div class="state"><i></i><span data-state></span></div><div class="station" data-title></div><div class="track" data-track hidden></div></div>
        <div class="turntable"><div class="record" aria-hidden="true"><div class="label"><img alt="" hidden><span data-record-text></span></div></div>
          <div class="arm"><button type="button" class="arm-edit" aria-haspopup="dialog" title="HendrikPlayer bewerken" aria-label="HendrikPlayer bewerken"></button><button type="button" class="arm-needle" aria-label="Lichtgrijze toonarm" aria-pressed="false" title="Toonarm licht of donker"></button></div></div><img class="album-cover" alt="Albumhoes" hidden>
      </div><div class="controls">
        <button type="button" data-play title="Afspelen / pauzeren" aria-label="Afspelen / pauzeren"></button>
        <input data-volume-slider type="range" min="0" max="100" step="1" aria-label="Volume" title="Volume">
        <button type="button" data-step="-1" aria-label="Volume lager">−</button><button type="button" data-step="1" aria-label="Volume hoger">+</button>
        <button type="button" data-station-open>${icon("radio")} Zenders</button>
      </div></div><output data-card-status role="status" hidden></output>
    </ha-card>
    <dialog class="station-dialog" aria-label="Zenders"><header class="header"><strong>Zenders</strong>
      <button type="button" aria-label="Sluiten" data-close>×</button></header>
      <div class="stations"></div><output role="status"></output>
      <details hidden><summary>Radiozender beheren</summary><hendrikplayer-station-editor></hendrikplayer-station-editor></details>
    </dialog>
    <dialog class="style" aria-label="HendrikPlayer bewerken"><header class="header">
      <span title="HendrikPlayer bewerken">${heading}</span><button type="button" aria-label="Sluiten" data-close>×</button></header>
      <div class="style-body"></div><output role="status"></output>
    </dialog>`;
    const root = this.shadowRoot;
    this.player = root.querySelector(".player");
    this.playButton = root.querySelector("[data-play]");
    this.styleDialog = root.querySelector(".style");
    this.stationDialog = root.querySelector(".station-dialog");
    this.stationGrid = root.querySelector(".stations");
    this.styleBody = root.querySelector(".style-body");
    root.querySelector(".arm-edit").onclick = () => {
      this.renderStyleEditor();
      this.openStyle();
    };
    root.querySelector("[data-station-open]").onclick = () => {
      this.stationDialog.querySelector("details").hidden = !this._hass?.user?.is_admin;
      this.stationDialog.querySelector("hendrikplayer-station-editor").hass = this._hass;
      this.stationDialog.showModal();
      this.renderStations();
      this.importLegacyStations();
    };
    for (const dialog of root.querySelectorAll("dialog")) {
      dialog.querySelector("[data-close]").onclick = () => dialog.close();
      dialog.addEventListener("click",event => {
        if (event.target !== dialog) return;
        const rect = dialog.getBoundingClientRect();
        if (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom) dialog.close();
      });
    }
    const header = this.styleDialog.querySelector("header");
    header.onpointerdown = event => {
      if (event.pointerType === "touch" || event.button !== 0 || event.target.closest("button")) return;
      const rect = this.styleDialog.getBoundingClientRect();
      const x = event.clientX - rect.left, y = event.clientY - rect.top;
      header.setPointerCapture(event.pointerId);
      header.onpointermove = move => this.positionDialog(move.clientX - x,move.clientY - y);
      header.onlostpointercapture = () => { header.onpointermove = null; };
    };
    this.playButton.onclick = () => this.media("media_play_pause");
    const needle = root.querySelector(".arm-needle");
    needle.onclick = () => needle.setAttribute("aria-pressed",String(needle.parentElement.classList.toggle("light")));
    for (const step of root.querySelectorAll("[data-step]")) step.onclick = () => {
      const volume = this.state?.attributes.volume_level;
      if (Number.isFinite(volume)) this.media("volume_set",{volume_level:Math.min(1,Math.max(0,Math.round(volume*100 + Number(step.dataset.step))/100))});
    };
    this.volumeSlider = root.querySelector("[data-volume-slider]");
    this.volumeSlider.oninput = () => {
      const level = this.volumeSlider.value + "%";
      this.volumeSlider.title = "Volume " + level;
      this.volumeSlider.style.setProperty("--volume-position",level);
    };
    this.volumeSlider.onchange = () => this.media("volume_set",{volume_level:Number(this.volumeSlider.value) / 100});
    root.addEventListener("wheel",event => {
      const slider = event.target.closest?.('input[type="range"]');
      if (!slider || slider.disabled || event.ctrlKey || !event.deltaY) return;
      const dialog = slider.closest("dialog");
      if (dialog && dialog.scrollHeight > dialog.clientHeight) return;
      event.preventDefault();
      const old = slider.value;
      if (event.deltaY < 0) slider.stepUp(); else slider.stepDown();
      if (slider.value !== old) slider.dispatchEvent(new Event("change",{bubbles:true}));
    },{passive:false});
    dragList(this.stationGrid,(from,to) => this.moveStation(from,to),() => {
      return getComputedStyle(this.stationGrid).gridTemplateColumns.split(" ").length;
    });
    this.applyStyles();
  }
  positionDialog(left,top) {
    const rect = this.styleDialog.getBoundingClientRect();
    this.styleDialog.style.setProperty("--dialog-left", Math.max(12,Math.min(left,innerWidth - rect.width - 12)) + "px");
    this.styleDialog.style.setProperty("--dialog-top", Math.max(12,Math.min(top,innerHeight - rect.height - 12)) + "px");
  }
  openStyle() {
    Object.assign(this.styleDialog.style,{position:"fixed",margin:"0",right:"auto",bottom:"auto"});
    this.styleDialog.showModal();
    const rect = this.player.getBoundingClientRect();
    this.positionDialog(rect.left + (rect.width - this.styleDialog.offsetWidth)/2,rect.bottom + 8);
  }
  get state() { return this._hass?.states[this.config?.entity]; }
  get playing() { return this.state?.state === "playing"; }
  updatePlayer() {
    if (!this.player) return;
    const state = this.state;
    const attrs = state?.attributes ?? {};
    const spotify = /spotify/i.test([attrs.source,attrs.media_content_id,attrs.app_name].filter(Boolean).join(" "));
    const art = spotify && this.playing && (attrs.entity_picture || attrs.media_image_url);
    this.player.classList.toggle("playing",this.playing);
    this.shadowRoot.querySelector("[data-state]").textContent = state
      ? (attrs.friendly_name || this.config.entity) + " · " + (this.playing ? "Speelt" : state.state === "paused" ? "Gepauzeerd" : state.state === "unavailable" ? "Niet beschikbaar" : "Stand-by")
      : "HendrikPlayer";
    const clean = value => /^(unknown|unavailable|none)$/i.test(String(value ?? "").trim()) ? "" : String(value ?? "").trim();
    const streamKey = value => clean(value).replace(/^x-rincon-mp3radio:\/\//i, "").replace(/^https?:\/\//i, "").replace(/\/$/, "");
    const active = streamKey(attrs.media_content_id);
    const list = this.data?.stations ?? [];
    const meta = this.config.station_entity ? clean(this._hass?.states[this.config.station_entity]?.state) : "";
    const row = list.find(item => active && streamKey(item.stream) === active) || list.find(item => meta && item.name.toLowerCase() === meta.toLowerCase());
    const title = spotify ? "Spotify" : meta || row?.name || clean(attrs.media_channel) || clean(attrs.media_title) || attrs.friendly_name || "Kies een mediaspeler";
    const track = this.shadowRoot.querySelector("[data-track]");
    track.textContent = (this.config.track_entity && clean(this._hass?.states[this.config.track_entity]?.state)) || [attrs.media_artist,spotify ? attrs.media_title : attrs.media_album_name].filter(Boolean).join(" · ");
    track.hidden = !track.textContent || track.textContent === title;
    this.shadowRoot.querySelector("[data-title]").textContent = title;
    const cover = this.shadowRoot.querySelector(".album-cover");
    const label = this.shadowRoot.querySelector(".record img");
    const labelText = this.shadowRoot.querySelector("[data-record-text]");
    const picture = spotify ? art : row?.icon || attrs.entity_picture;
    cover.hidden = !art;
    label.hidden = !picture;
    labelText.hidden = !!picture;
    labelText.textContent = title.slice(0,2).toUpperCase();
    for (const [image,url] of [[cover,art],[label,picture]]) {
      if (url && image.getAttribute("src") !== url) image.src = url;
      if (!url) image.removeAttribute("src");
    }
    this.shadowRoot.querySelector(".deck").classList.toggle("playing",this.playing);
    this.shadowRoot.querySelector(".deck").classList.toggle("with-cover",Boolean(art));
    const playIcon = this.playing ? "pause" : "play";
    if (this.playButton.dataset.icon !== playIcon) {
      this.playButton.innerHTML = icon(playIcon);
      this.playButton.dataset.icon = playIcon;
    }
    this.playButton.disabled = !state;
    this.shadowRoot.querySelector("[data-station-open]").disabled = !this._hass;
    const supportedVolume = Number.isFinite(attrs.volume_level);
    for (const step of this.shadowRoot.querySelectorAll("[data-step]")) step.disabled = !supportedVolume;
    this.volumeSlider.disabled = !supportedVolume;
    if (!this.volumeSlider.matches(":active")) {
      this.volumeSlider.value = supportedVolume ? Math.round(attrs.volume_level*100) : 0;
      this.volumeSlider.oninput();
    }
    if (!this.playing) {
      cancelAnimationFrame(this.frame);
      this.frame = undefined;
      this.previous = undefined;
    } else this.animate();
    this.applyStyles();
  }
  async media(service, data = {}) {
    if (!this.state) return false;
    try {
      await this._hass.callService("media_player",service,data,{entity_id:this.config.entity});
      return true;
    } catch (error) {
      this.status(error.message || "De speler kon de opdracht niet uitvoeren.");
      return false;
    }
  }
  status(message, dialog = this.styleDialog?.open ? this.styleDialog : this.stationDialog?.open ? this.stationDialog : null) {
    const output = dialog?.querySelector("output") ?? this.shadowRoot?.querySelector("[data-card-status]");
    if (!output) return;
    output.hidden = !message && !dialog;
    output.textContent = message;
  }
  renderStations() {
    if (!this.stationGrid) return;
    const stations = this.data?.stations ?? [];
    const admin = Boolean(this._hass?.user?.is_admin);
    this.stationGrid.innerHTML = stations.map((station,index) => `<button type="button" class="station-tile"
      draggable="${admin}" data-index="${index}" title="${escape(station.name)}">${station.icon
        ? `<img alt="" src="${escape(station.icon)}" draggable="false">` : icon("radio")}
      <span>${escape(station.name)}</span></button>`).join("");
    for (const button of this.stationGrid.children) {
      const station = stations[Number(button.dataset.index)];
      const image = button.querySelector("img");
      if (image) image.onerror = () => { image.hidden = true; image.insertAdjacentHTML("afterend",icon("radio")); };
      button.onclick = async () => {
        if (this.stationBusy || !this.state) {
          if (!this.state) this.status("Kies eerst een mediaspeler in de kaarteditor.",this.stationDialog);
          return;
        }
        let success;
        if (this.config.station_script) {
          try {
            await this._hass.callService("script",this.config.station_script,{player:this.config.entity,station:station.name,stream:station.stream});
            success = true;
          } catch (error) { this.status(error.message || "Afspelen mislukt.",this.stationDialog); }
        } else success = await this.media("play_media",{media_content_id:station.stream,media_content_type:"music"});
        if (success) {
          this.currentStation = {...station,entity:this.config.entity};
          this.updatePlayer();
          this.stationDialog.close();
        }
      };
    }
    if (!stations.length && this.stationDialog.open) {
      this.status(this.data ? "Voeg je eerste zender toe via Radiozender beheren." : "Zenders laden…",this.stationDialog);
    } else if (stations.length && !this.stationBusy) this.status("",this.stationDialog);
  }
  async importLegacyStations() {
    if (!this.config.station_dashboard || !this.data || this.data.station_revision !== 0 || !this._hass?.user?.is_admin || this.importing) return;
    this.importing = true;
    const revision = this.data.station_revision;
    try {
      const config = await this._hass.callWS({type:"lovelace/config",url_path:this.config.station_dashboard,force:true});
      const rows = config.button_card_templates?.radionew_station_grid?.variables?.stations;
      if (!Array.isArray(rows) || !rows.length) throw Error("Geen bestaande zenders gevonden.");
      const stations = [...new Map(rows.map(([name,stream,icon]) => [stream,{name,stream,icon:icon || ""}])).values()];
      await this._hass.callWS({type:"hendrikplayer/stations",stations,revision});
    } catch (error) {
      this.status(error.message || "Zenders overnemen mislukt.",this.stationDialog);
    } finally { this.importing = false; }
  }
  async moveStation(from,to) {
    if (!this.data || this.stationBusy || !this._hass?.user?.is_admin) return;
    const stations = [...this.data.stations];
    const [station] = stations.splice(from,1);
    if (!station || to < 0 || to > stations.length) return;
    stations.splice(to,0,station);
    this.stationBusy = true;
    const old = this.data;
    this.data = {...old,stations};
    this.renderStations();
    this.stationGrid.children[to]?.focus();
    try {
      this.data = await this._hass.callWS({type:"hendrikplayer/stations",stations,revision:old.station_revision});
      this.status("Zendervolgorde opgeslagen.",this.stationDialog);
    } catch (error) {
      this.data = await this._hass.callWS({type:"hendrikplayer/get"}).catch(() => old);
      this.renderStations();
      this.status(error.message || "Opslaan is mislukt.",this.stationDialog);
    } finally { this.stationBusy = false; }
  }
  value(part) {
    const palette = this.config?.palette_entity && this._hass?.states[this.config.palette_entity]?.state?.split(",");
    const legacy = palette && palette[gradientKeys.indexOf(part)];
    const fallback = /^#[0-9a-f]{6}(?:[0-9a-f]{2})?$/i.test(legacy ?? "")
      ? {color:legacy.slice(0,7),opacity:legacy.length === 9 ? parseInt(legacy.slice(7),16)*100/255 : 100} : {};
    return {...defaults[part],...fallback,...this.data?.styles[part],...this.pendingStyles[part]};
  }
  get part() {
    if (this.tab === "img") return this.imagePart;
    return this.backgroundPart === "text" && this.editOutline ? "textOutline" : this.backgroundPart;
  }
  applyStyles() {
    if (!this.player) return;
    const style = this.player.style;
    for (const part of Object.keys(defaults)) {
      const value = this.value(part);
      const [h,s,l] = colorHsl(value.color);
      const rotated = value.rotate ? (h + (this.phases[part] ?? 0)) % 360 : h;
      const brightness = part === "lines" || part === "lp" ? value.brightness - 100 : value.brightness;
      const light = brightness < 0 ? l * (100 + brightness)/100 : l + (100 - l)*brightness/100;
      const opacity = value.opacity ?? 100;
      style.setProperty("--style-" + part,`hsl(${rotated} ${s}% ${light}% / ${opacity/100})`);
    }
    style.setProperty("--left-glow","color-mix(in srgb,var(--style-glowLeft) 42%,transparent)");
    style.setProperty("--right-glow","color-mix(in srgb,var(--style-glowRight) 42%,transparent)");
    style.setProperty("--line-width",this.value("lines").width + "px");
    style.setProperty("--lp-width",this.value("lp").width + "px");
    style.setProperty("--border-width",this.value("border").width + "px");
    style.setProperty("--glow-opacity",Math.max(0,28 + this.value("glow").intensity * (this.value("glow").intensity < 0 ? .28 : .52)) + "%");
    style.setProperty("--volume-slider-opacity",String(this.value("controls").volumeOpacity / 100));
    style.setProperty("--volume-tint","var(--style-volume)");
    this.updateWheel();
  }
  animate() {
    if (this.frame !== undefined || !this.isConnected || !this.playing || matchMedia("(prefers-reduced-motion: reduce)").matches ||
        !Object.keys(defaults).some(part => this.value(part).rotate)) return;
    this.frame = requestAnimationFrame(now => {
      this.frame = undefined;
      const elapsed = this.previous === undefined ? 0 : Math.min(80,now - this.previous);
      this.previous = now;
      for (const part of Object.keys(defaults)) {
        const value = this.value(part);
        if (value.rotate) this.phases[part] = ((this.phases[part] ?? 0) + elapsed * value.speed * .006) % 360;
      }
      this.applyStyles();
      this.animate();
      if (this.frame === undefined) this.previous = undefined;
    });
  }
  async saveStyle(part,patch) {
    if (!this.data || !this._hass?.user?.is_admin) return;
    const marker = {...this.pendingStyles[part],...patch};
    this.pendingStyles[part] = marker;
    this.applyStyles();
    this.refreshStyleEditor();
    this.animate();
    try {
      await this._hass.callWS({type:"hendrikplayer/style",part,patch});
      if (this.pendingStyles[part] === marker) this.status("",this.styleDialog);
    } catch (error) {
      this.status(error.message || "Stijl opslaan is mislukt.",this.styleDialog);
    } finally {
      if (this.pendingStyles[part] === marker) delete this.pendingStyles[part];
      this.applyStyles();
      this.refreshStyleEditor();
    }
  }
  renderStyleEditor() {
    const part = this.part;
    const values = this.value(part);
    const gradient = Boolean(gradientParts[part]);
    const tabs = ["bg","img"];
    const modes = [["glow","Gloed"],["border","Rand"]];
    const canEdit = this._hass?.user?.is_admin;
    const sliders = ["brightness","opacity","volumeOpacity","intensity","width","speed"].filter(key => key in values).map(key => {
      let [label,min,max,step,unit] = specs[key];
      if (key === "brightness" && !["lp","lines"].includes(part)) min = -100;
      if (key === "width" && part === "border") [label,min,max] = ["Border width",0,20];
      return `<label title="${label}"><span class="heading"><span>${label}</span><span data-value="${key}">${values[key]}${unit}</span></span>
        <input type="range" aria-label="${label}" data-style="${key}" data-unit="${unit}" min="${min}" max="${max}" step="${step}" value="${values[key]}"></label>`;
    });
    if ("rotate" in values) {
      sliders.splice(sliders.length-1,0,`<div class="rotation-options">
        <label title="Rotate">${rotateIcon}<input type="checkbox" aria-label="Rotate" data-rotate ${values.rotate ? "checked" : ""}></label>
        ${gradient && this.backgroundPart === "text" ? `<label title="Tekstomlijning bewerken"><input type="checkbox" aria-label="Outline" data-outline-mode ${this.editOutline ? "checked" : ""}>Outline</label>` : ""}
      </div>`);
    }
    this.styleBody.innerHTML = `<div class="tabs" role="tablist" aria-label="Kaart bewerken">
      ${tabs.map(tab => `<button type="button" role="tab" id="tab-${tab}" data-tab="${tab}" tabindex="${tab === this.tab ? 0 : -1}" aria-controls="style-tab-panel" aria-selected="${tab === this.tab}">${tab === "img" ? "Pic" : tab.toUpperCase()}</button>`).join("")}</div><div id="style-tab-panel" role="tabpanel" aria-labelledby="tab-${this.tab}">
      ${this.tab === "img" ? `<div class="segments" role="group" aria-label="Onderdeel">${modes.map(([key,label]) =>
        `<button type="button" data-part="${key}" aria-pressed="${this.imagePart === key}">${label}</button>`).join("")}</div>` : ""}
      ${this.tab === "bg" ? `<label class="stop">Onderdeel<select>${backgroundOptions.map(key =>
        `<option value="${key}" ${key === this.backgroundPart ? "selected" : ""}>${backgroundLabel(key)}</option>`).join("")}</select></label>` : ""}
      <div class="layout"><div class="color-side"><button type="button" class="wheel" aria-label="Kleurenwiel"></button>
        <div class="row"><input aria-label="Hexkleur" maxlength="7" data-hex value="${values.color}">
        <input aria-label="Kleurkiezer" type="color" value="${values.color}"></div>
        <div class="palette">${this.presets.map((color,index) => `<button type="button" data-preset="${index}" style="background:${color}"
          title="${color} · dubbelklik om op te slaan" aria-label="Voorkeurkleur ${index+1}: ${color}"></button>`).join("")}</div>
      </div><div class="sliders">${sliders.join("")}</div></div>
      <div class="actions"><button type="button" data-reset>Sliders terugzetten</button></div></div>`;
    const root = this.styleBody;
    for (const button of root.querySelectorAll("[data-tab],[data-part]")) button.onclick = () => {
      if (button.dataset.tab) this.tab = button.dataset.tab;
      else this.imagePart = button.dataset.part;
      this.renderStyleEditor();
      root.querySelector(`[${button.dataset.tab ? "data-tab" : "data-part"}="${button.dataset.tab || button.dataset.part}"]`)?.focus();
    };
    root.querySelector("[role=tablist]").onkeydown = event => {
      if (!["ArrowLeft","ArrowRight","Home","End"].includes(event.key)) return;
      event.preventDefault();
      const target = event.key === "Home" ? "bg" : event.key === "End" ? "img" : this.tab === "bg" ? "img" : "bg";
      root.querySelector('[data-tab="' + target + '"]').click();
    };
    const select = root.querySelector("select");
    if (select) select.onchange = () => { this.backgroundPart = select.value; this.renderStyleEditor(); root.querySelector("select").focus(); };
    const hex = root.querySelector("[data-hex]");
    const nativeColor = root.querySelector("[type=color]");
    const wheel = root.querySelector(".wheel");
    hex.onchange = () => {
      const color = "#" + hex.value.trim().replace(/^#/,"");
      hex.setCustomValidity(/^#[a-f0-9]{6}$/i.test(color) ? "" : "Gebruik zes hextekens.");
      if (hex.reportValidity()) this.saveStyle(part,{color});
    };
    nativeColor.onchange = () => this.saveStyle(part,{color:nativeColor.value});
    wheel.onpointerdown = event => {
      if (!canEdit || event.button !== 0) return;
      const rect = wheel.getBoundingClientRect();
      const colorAt = pointer => {
        const x = pointer.clientX - rect.left - rect.width/2, y = pointer.clientY - rect.top - rect.height/2;
        return wheelHex((Math.atan2(y,x)*180/Math.PI + 360)%360,Math.min(1,Math.hypot(x,y)/(rect.width/2)));
      };
      wheel.setPointerCapture(event.pointerId);
      wheel.onpointermove = pointer => this.updateWheel(colorAt(pointer));
      wheel.onpointerup = pointer => this.saveStyle(part,{color:colorAt(pointer)});
      wheel.onlostpointercapture = () => { wheel.onpointermove = wheel.onpointerup = null; this.updateWheel(); };
      this.updateWheel(colorAt(event));
    };
    wheel.ondblclick = () => this.saveStyle(part,{color:defaults[part].color});
    let presetTimer;
    for (const button of root.querySelectorAll("[data-preset]")) {
      const index = Number(button.dataset.preset);
      button.onclick = () => {
        clearTimeout(presetTimer);
        presetTimer = setTimeout(() => this.saveStyle(part,{color:this.presets[index]}),260);
      };
      button.ondblclick = () => {
        clearTimeout(presetTimer);
        this.presets[index] = this.value(part).color;
        try { localStorage.setItem("hendrikplayer/presets",JSON.stringify(this.presets)); } catch {}
        this.renderStyleEditor();
      };
    }
    for (const slider of root.querySelectorAll("[data-style]")) {
      const key = slider.dataset.style;
      slider.oninput = () => { root.querySelector(`[data-value="${key}"]`).textContent = slider.value + slider.dataset.unit; };
      slider.onchange = () => this.saveStyle(part,{[key]:Number(slider.value)});
      slider.ondblclick = () => this.saveStyle(part,{[key]:defaults[part][key]});
    }
    const outline = root.querySelector("[data-outline-mode]");
    if (outline) outline.onchange = () => {
      this.editOutline = outline.checked;
      this.renderStyleEditor();
      root.querySelector("[data-outline-mode]").focus();
    };
    const rotate = root.querySelector("[data-rotate]");
    if (rotate) rotate.onchange = () => this.saveStyle(part,{rotate:rotate.checked});
    root.querySelector("[data-reset]").onclick = () => this.saveStyle(part,Object.fromEntries(
      [...root.querySelectorAll("[data-style]")].map(slider => [slider.dataset.style,defaults[part][slider.dataset.style]]),
    ));
    for (const input of root.querySelectorAll("input,.wheel,[data-preset],[data-reset]")) input.disabled = !canEdit;
    this.refreshStyleEditor();
  }
  refreshStyleEditor() {
    if (!this.styleBody?.childElementCount) return;
    const value = this.value(this.part);
    for (const slider of this.styleBody.querySelectorAll("[data-style]")) {
      if (slider.matches(":active")) continue;
      slider.value = value[slider.dataset.style];
      slider.oninput();
    }
    const rotate = this.styleBody.querySelector("[data-rotate]");
    if (rotate) rotate.checked = value.rotate;
    for (const input of this.styleBody.querySelectorAll("[data-hex],[type=color]")) {
      if (input !== this.shadowRoot.activeElement) input.value = value.color;
    }
    this.updateWheel();
  }
  updateWheel(preview) {
    if (!this.styleBody) return;
    const wheel = this.styleBody.querySelector(".wheel");
    if (!wheel) return;
    const value = this.value(this.part);
    const hsv = colorHsl(preview ?? value.color);
    const l = hsv[2]/100;
    const c = (1-Math.abs(2*l-1))*hsv[1]/100;
    const radius = l + c/2 ? 50*c/(l+c/2) : 0;
    const hue = (hsv[0] + (!preview && value.rotate ? this.phases[this.part] ?? 0 : 0)) % 360;
    const angle = hue*Math.PI/180;
    wheel.style.setProperty("--x",50+radius*Math.cos(angle)+"%");
    wheel.style.setProperty("--y",50+radius*Math.sin(angle)+"%");
    wheel.style.setProperty("--pick",preview ?? `hsl(${hue} ${hsv[1]}% ${hsv[2]}%)`);
  }
}
customElements.define("hendrikplayer-card",HendrikPlayerCard);
customElements.define("player-black-card", class extends HendrikPlayerCard {});
window.customCards ??= [];
window.customCards.push({type:"hendrikplayer-card",name:"HendrikPlayer",description:"Platenspeler, zenderpopup en gedeelde stijlinstellingen."});

class StationManagerCard extends HTMLElement {
  setConfig(_config) {
    if (this.shadowRoot) return;
    this.attachShadow({mode:"open"}).innerHTML = `<style>${css}
      ha-card{padding:14px;color:var(--primary-text-color)}</style>
      <ha-card><header class="header"><strong>Radiozender beheren</strong></header>
      <hendrikplayer-station-editor></hendrikplayer-station-editor></ha-card>`;
    if (this._hass) this.hass = this._hass;
  }
  set hass(value) {
    this._hass = value;
    if (this.shadowRoot) this.shadowRoot.querySelector("hendrikplayer-station-editor").hass = value;
  }
  static getStubConfig() { return {}; }
}
customElements.define("hendrikplayer-station-manager",StationManagerCard);
customElements.define("player-black-station-manager", class extends StationManagerCard {});
window.customCards.push({type:"hendrikplayer-station-manager",name:"Radiozender beheren",
  description:"Bewerk de centrale zenderlijst voor HendrikPlayer."});
