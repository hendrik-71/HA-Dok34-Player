const gradientParts = {
  start: ["Begin", "#172b57"], middle: ["Midden", "#30283e"], end: ["Einde", "#522b36"],
  glowLeft: ["Gloed links", "#6558c1"], glowRight: ["Gloed rechts", "#118c91"],
  text: ["Tekst", "#f4f4ff"], controls: ["Bediening", "#ffffff"],
  stations: ["Zenders-knop", "#183643"], volume: ["Volumebalk", "#302846"],
};
const gradientKeys = Object.keys(gradientParts);
const defaults = Object.fromEntries(Object.entries(gradientParts).map(([key, [, color]]) => [
  key, {color, brightness: 0, opacity: 100, rotate: false, speed: 6},
]));
Object.assign(defaults, {
  lines: {color: "#ffffff", brightness: 100, opacity: 12, width: 1, rotate: false, speed: 6},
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
  :host{display:block;color:var(--primary-text-color,#ececf7);font:inherit}
  [hidden]{display:none!important}
  button,input,select{font:inherit;color:inherit}
  button{cursor:pointer;border:1px solid #ffffff35;border-radius:9px;background:#ffffff13;padding:7px 10px}
  button:disabled{opacity:.5;cursor:default}
  button:focus-visible,input:focus-visible,select:focus-visible{outline:2px solid #b4a1ed;outline-offset:2px}
  ha-icon{--mdc-icon-size:19px;vertical-align:middle}
  ha-card{overflow:hidden;border-radius:24px;color:var(--style-text)}
  .player{background:repeating-linear-gradient(135deg,var(--style-lines) 0 var(--line-width),transparent var(--line-width) 8px),
    radial-gradient(ellipse at 14% 75%,var(--left-glow),transparent 58%),
    radial-gradient(ellipse at 85% 40%,var(--right-glow),transparent 59%),
    linear-gradient(118deg,var(--style-start),var(--style-middle),var(--style-end))}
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
  dialog{width:min(490px,calc(100vw - 24px));max-height:calc(100dvh - 24px);box-sizing:border-box;overflow:auto;
    border:1px solid #594d78;border-radius:15px;background:#15182a;color:#f4efff;padding:14px}
  dialog::backdrop{background:#09071377}
  .header,.row,.tabs,.segments,.actions{display:flex;align-items:center;gap:7px}
  .header{justify-content:space-between;margin-bottom:12px}
  .style header{cursor:move;touch-action:none;user-select:none}
  .header button{padding:4px 8px}.header strong{font-size:16px}
  .tabs,.segments{margin-bottom:10px}.tabs button,.segments button{flex:1}
  [aria-pressed=true],[aria-selected=true]{background:#382c56;border-color:#c3a9ff}
  .stop{display:flex;align-items:center;justify-content:space-between;gap:10px;margin-bottom:10px}
  .layout{display:grid;grid-template-columns:minmax(85px,140px) minmax(0,1fr);gap:12px}
  .color-side,.sliders{display:grid;align-content:start;gap:8px;min-width:0}
  .sliders{border:1px solid #453b5f;border-radius:9px;padding:9px;background:#1a1e31}
  .sliders label{display:grid;gap:4px}
  .sliders .heading{display:flex;align-items:center;justify-content:space-between;gap:5px;font-size:12px}
  .sliders ha-icon{--mdc-icon-size:15px}
  input[type=range]{accent-color:#b4a1ed;margin:0;width:100%}
  .wheel{aspect-ratio:1;width:100%;border-radius:50%;position:relative;padding:0;touch-action:none;cursor:crosshair;
    background:radial-gradient(circle closest-side,#fff,transparent),conic-gradient(from 90deg,red,yellow,lime,cyan,blue,magenta,red)}
  .wheel:after{content:"";position:absolute;left:var(--x,50%);top:var(--y,50%);transform:translate(-50%,-50%);width:10px;height:10px;
    border:2px solid white;border-radius:50%;background:var(--pick);box-shadow:0 0 2px black;pointer-events:none}
  .row input:not([type=color]),.stop select{min-width:0;max-width:100%;flex:1;background:#20243a;border:1px solid #594d78;border-radius:6px;padding:6px}
  input[type=color]{width:30px;height:28px;padding:0;background:transparent;border:0}
  .palette{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:4px}
  .palette button{padding:0;aspect-ratio:1;border-radius:4px}
  .actions{justify-content:flex-end;flex-wrap:wrap;margin-top:10px}
  .stations{display:grid;grid-template-columns:repeat(auto-fit,minmax(72px,1fr));gap:7px}
  .station{position:relative;display:grid;place-items:center;min-height:70px;gap:4px;cursor:grab;overflow-wrap:anywhere;font-size:12px}
  .station img{width:37px;height:37px;object-fit:contain;pointer-events:none}
  .dragged{opacity:.55}.target{outline:2px solid #b4a1ed}
  output{display:block;min-height:1em;margin-top:6px;font-size:12px}
  @media(prefers-reduced-motion:reduce){.playing .record{animation-play-state:paused}}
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
    }, {type: "player_black/subscribe"}).catch(error => {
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

function dragList(container, move, columns = () => 1) {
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
    const item = tile(event);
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
    const item = tile(event);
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
      .form input{box-sizing:border-box;width:100%;background:#20243a;border:1px solid #594d78;border-radius:6px;padding:7px}
      .list{display:grid;gap:4px;margin:9px 0}.list button{text-align:left;cursor:grab}
    </style>
    <div class="list"></div>
    <form class="form"><label>Naam<input name="name" required maxlength="80"></label>
      <label>Stream-URL<input name="stream" required maxlength="2048"></label>
      <label>Logo-URL<input name="icon" maxlength="2048" placeholder="Optioneel"></label>
      <div class="row"><button type="submit">Toevoegen</button><button type="button" data-new hidden>Nieuwe zender</button>
      <button type="button" data-remove hidden>Verwijderen uit concept</button></div></form>
    <div class="actions"><button type="button" data-reload>Lijst opnieuw laden</button>
      <button type="button" data-save disabled>Zenderlijst opslaan</button></div><output role="status"></output>`;
    const root = this.shadowRoot;
    this.list = root.querySelector(".list");
    this.form = root.querySelector("form");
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
    root.querySelector("[data-remove]").onclick = () => {
      if (this.index === undefined) return;
      this.draft.splice(this.index,1);
      this.changed();
      this.select();
    };
    root.querySelector("[data-reload]").onclick = () => this.reset();
    this.saveButton.onclick = () => this.save();
    dragList(this.list,(from,to) => {
      const [station] = this.draft.splice(from,1);
      this.draft.splice(to,0,station);
      this.changed();
      this.select();
    });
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
    this.list.innerHTML = this.draft.map((row,index) =>
      `<button type="button" draggable="true" data-index="${index}">${escape(row.name)}</button>`).join("");
    for (const button of this.list.children) button.onclick = () => this.select(Number(button.dataset.index));
  }
  select(index) {
    this.index = index;
    const row = this.draft[index];
    for (const key of ["name","stream","icon"]) this.form.elements[key].value = row?.[key] ?? "";
    this.form.querySelector("[type=submit]").textContent = row ? "Bijwerken in concept" : "Toevoegen";
    this.shadowRoot.querySelector("[data-remove]").hidden = !row;
    this.shadowRoot.querySelector("[data-new]").hidden = !row;
  }
  async save() {
    this.saving = true;
    for (const el of this.form.elements) el.disabled = true;
    this.saveButton.disabled = true;
    this.list.inert = true;
    try {
      this.latest = await this._hass.callWS({type:"player_black/stations",stations:this.draft,revision:this.revision});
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
customElements.define("player-black-station-editor",StationEditor);

class PlayerBlackEditor extends HTMLElement {
  setConfig(config) { this.config = config; this.updateEditor(); }
  set hass(hass) {
    this._hass = hass;
    this.updateEditor();
  }
  updateEditor() {
    if (!this.config || !this._hass) return;
    if (!this.shadowRoot) {
      this.attachShadow({mode:"open"}).innerHTML = `<style>${css}details{margin-top:14px}summary{cursor:pointer;padding:7px 0}</style>
        <ha-selector></ha-selector><details><summary>Radiozender beheren</summary><player-black-station-editor></player-black-station-editor></details>`;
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
    this.shadowRoot.querySelector("player-black-station-editor").hass = this._hass;
  }
}
customElements.define("player-black-card-editor",PlayerBlackEditor);

const specs = {
  brightness: ["Helderheid","brightness-6",0,100,1,"%"],
  opacity: ["Zichtbaarheid","opacity",0,100,1,"%"],
  speed: ["Rotatiesnelheid","speedometer",1,30,1," omw/min"],
  width: ["Lijndikte","line-weight",0.5,6,0.5," px"],
  intensity: ["Gloedintensiteit","lightbulb-on-outline",-100,100,1,"%"],
};
const rotateIcon = '<svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true"><path d="M18.5 18.5A8.5 8.5 0 1 1 20 9" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/><path d="m16.5 8.1 5.3-2.2-.5 5.8z" fill="currentColor"/></svg>';

class PlayerBlackCard extends HTMLElement {
  static getConfigElement() { return document.createElement("player-black-card-editor"); }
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
        this.status("Player Black-opslag is niet beschikbaar.");
        return;
      }
      const stationChange = data.station_revision !== this.data?.station_revision;
      this.data = data;
      if (stationChange) this.renderStations();
      this.refreshStyleEditor();
      this.applyStyles();
      this.animate();
    });
  }
  render() {
    this.tab = "bg";
    this.backgroundPart = "gradient";
    this.gradientPart = "start";
    this.imagePart = "glow";
    this.phases = {};
    this.pendingStyles = {};
    try { this.presets = JSON.parse(localStorage.getItem("player-black/presets")); } catch {}
    if (!Array.isArray(this.presets) || this.presets.length !== 10 || !this.presets.every(color => /^#[0-9a-f]{6}$/i.test(color))) {
      this.presets = [...presets];
    }
    this.attachShadow({mode:"open"}).innerHTML = `<style>${css}</style><ha-card>
      <div class="player"><div class="deck">
        <div class="track"><span data-state></span><strong data-title></strong><span data-track></span></div>
        <img class="cover" alt="Albumhoes" hidden>
        <div class="turntable"><div class="record"><img alt="" hidden></div>
          <button type="button" class="arm" title="Player Black bewerken" aria-label="Player Black bewerken"></button></div>
      </div><div class="controls">
        <button type="button" data-play title="Afspelen / pauzeren" aria-label="Afspelen / pauzeren"></button>
        ${[2,10,14,24,40,70].map(value => `<button type="button" data-volume="${value}">${value}</button>`).join("")}
        <input aria-label="Volume" title="Volume" type="range" min="0" max="100">
        <button type="button" data-station-open>${icon("radio")} Zenders</button>
      </div></div><output data-card-status role="status" hidden></output>
    </ha-card>
    <dialog class="station-dialog" aria-label="Zenders"><header class="header"><strong>Zenders</strong>
      <button type="button" aria-label="Sluiten" data-close>×</button></header>
      <div class="stations"></div><output role="status"></output>
      <details hidden><summary>Radiozender beheren</summary><player-black-station-editor></player-black-station-editor></details>
    </dialog>
    <dialog class="style" aria-label="Player Black bewerken"><header class="header">
      <span title="Player Black bewerken">${heading}</span><button type="button" aria-label="Sluiten" data-close>×</button></header>
      <div class="style-body"></div><output role="status"></output>
    </dialog>`;
    const root = this.shadowRoot;
    this.player = root.querySelector(".player");
    this.volume = root.querySelector(".controls input");
    this.playButton = root.querySelector("[data-play]");
    this.styleDialog = root.querySelector(".style");
    this.stationDialog = root.querySelector(".station-dialog");
    this.stationGrid = root.querySelector(".stations");
    this.styleBody = root.querySelector(".style-body");
    root.querySelector(".arm").onclick = () => {
      this.renderStyleEditor();
      this.openStyle();
    };
    root.querySelector("[data-station-open]").onclick = () => {
      this.stationDialog.querySelector("details").hidden = !this._hass?.user?.is_admin;
      this.stationDialog.querySelector("player-black-station-editor").hass = this._hass;
      this.stationDialog.showModal();
      this.renderStations();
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
      if (event.button !== 0 || event.target.closest("button")) return;
      const rect = this.styleDialog.getBoundingClientRect();
      const x = event.clientX - rect.left, y = event.clientY - rect.top;
      header.setPointerCapture(event.pointerId);
      header.onpointermove = move => this.positionDialog(move.clientX - x,move.clientY - y);
      header.onlostpointercapture = () => { header.onpointermove = null; };
    };
    this.playButton.onclick = () => this.media("media_play_pause");
    this.volume.onchange = () => this.media("volume_set",{volume_level:Number(this.volume.value) / 100});
    for (const button of root.querySelectorAll("[data-volume]")) {
      button.onclick = () => this.media("volume_set",{volume_level:Number(button.dataset.volume) / 100});
    }
    root.addEventListener("wheel",event => {
      const slider = event.target.closest?.('input[type="range"]');
      if (!slider || slider.disabled || event.ctrlKey || !event.deltaY) return;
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
    this.styleDialog.style.left = Math.max(12,Math.min(left,innerWidth - rect.width - 12)) + "px";
    this.styleDialog.style.top = Math.max(12,Math.min(top,innerHeight - rect.height - 12)) + "px";
  }
  openStyle() {
    Object.assign(this.styleDialog.style,{position:"fixed",margin:"0",inset:"auto"});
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
      ? "BLACK · " + (this.playing ? "Speelt" : state.state === "paused" ? "Gepauzeerd" : state.state === "unavailable" ? "Niet beschikbaar" : "Stand-by")
      : "BLACK";
    this.shadowRoot.querySelector("[data-title]").textContent = spotify ? "Spotify" :
      (this.currentStation?.entity === this.config?.entity && this.currentStation.stream === attrs.media_content_id ? this.currentStation.name : "") ||
      attrs.media_channel || attrs.media_title || attrs.friendly_name || "Kies een mediaspeler";
    this.shadowRoot.querySelector("[data-track]").textContent = [attrs.media_artist,spotify ? attrs.media_title : attrs.media_album_name].filter(Boolean).join(" · ");
    for (const img of this.shadowRoot.querySelectorAll(".cover,.record img")) {
      img.hidden = !art;
      if (art && img.getAttribute("src") !== art) img.src = art;
      if (!art) img.removeAttribute("src");
    }
    this.shadowRoot.querySelector(".record").classList.toggle("with-cover",Boolean(art));
    const playIcon = this.playing ? "pause" : "play";
    if (this.playButton.dataset.icon !== playIcon) {
      this.playButton.innerHTML = icon(playIcon);
      this.playButton.dataset.icon = playIcon;
    }
    this.playButton.disabled = !state;
    this.shadowRoot.querySelector("[data-station-open]").disabled = !this._hass;
    this.volume.disabled = !Number.isFinite(attrs.volume_level);
    if (!this.volume.matches(":active") && Number.isFinite(attrs.volume_level)) this.volume.value = Math.round(attrs.volume_level*100);
    for (const button of this.shadowRoot.querySelectorAll("[data-volume]")) {
      button.disabled = this.volume.disabled;
      button.setAttribute("aria-pressed",String(Number(button.dataset.volume) === Math.round(attrs.volume_level*100)));
    }
    if (!this.playing) {
      cancelAnimationFrame(this.frame);
      this.frame = undefined;
      this.previous = undefined;
    } else this.animate();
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
    this.stationGrid.innerHTML = stations.map((station,index) => `<button type="button" class="station"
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
        const success = await this.media("play_media",{media_content_id:station.stream,media_content_type:"music"});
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
      this.data = await this._hass.callWS({type:"player_black/stations",stations,revision:old.station_revision});
      this.status("Zendervolgorde opgeslagen.",this.stationDialog);
    } catch (error) {
      this.data = await this._hass.callWS({type:"player_black/get"}).catch(() => old);
      this.renderStations();
      this.status(error.message || "Opslaan is mislukt.",this.stationDialog);
    } finally { this.stationBusy = false; }
  }
  value(part) { return {...defaults[part],...this.data?.styles[part],...this.pendingStyles[part]}; }
  get part() { return this.tab === "img" ? this.imagePart : this.backgroundPart === "gradient" ? this.gradientPart : this.backgroundPart; }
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
    style.setProperty("--cover-glow-size",Math.max(0,12 + this.value("glow").intensity*.12) + "px");
    style.setProperty("--volume-tint","color-mix(in srgb,var(--style-volume) 58%,transparent)");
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
      await this._hass.callWS({type:"player_black/style",part,patch});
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
    const modes = this.tab === "bg" ? [["gradient","Kleurverloop"],["lines","Lines"],["lp","LP"]] : [["glow","Gloed"],["border","Rand"]];
    const selected = this.tab === "bg" ? this.backgroundPart : this.imagePart;
    const canEdit = this._hass?.user?.is_admin;
    const sliders = ["intensity","width","brightness","opacity","speed"].filter(key => key in values).map(key => {
      let [label,glyph,min,max,step,unit] = specs[key];
      if (key === "brightness" && !["lp","lines"].includes(part)) min = -100;
      if (key === "width" && part === "border") [label,glyph,min,max] = ["Randdikte","border-all",0,20];
      return `<label title="${label}"><span class="heading">${icon(glyph)}<span data-value="${key}">${values[key]}${unit}</span></span>
        <input type="range" aria-label="${label}" data-style="${key}" data-unit="${unit}" min="${min}" max="${max}" step="${step}" value="${values[key]}"></label>`;
    });
    if ("rotate" in values) {
      sliders.splice(sliders.length-1,0,`<label title="Rotate" class="row"><span class="heading">${rotateIcon}
        <input type="checkbox" aria-label="Rotate" data-rotate ${values.rotate ? "checked" : ""}></span></label>`);
    }
    this.styleBody.innerHTML = `<div class="tabs" role="tablist" aria-label="Kaart bewerken">
      ${tabs.map(tab => `<button type="button" role="tab" data-tab="${tab}" aria-selected="${tab === this.tab}">${tab}</button>`).join("")}</div>
      <div class="segments" role="group" aria-label="Onderdeel">${modes.map(([key,label]) =>
        `<button type="button" data-part="${key}" aria-pressed="${selected === key}">${label}</button>`).join("")}</div>
      ${gradient ? `<label class="stop">Onderdeel<select>${gradientKeys.map(key =>
        `<option value="${key}" ${key === part ? "selected" : ""}>${gradientParts[key][0]}</option>`).join("")}</select></label>` : ""}
      <div class="layout"><div class="color-side"><button type="button" class="wheel" aria-label="Kleurenwiel"></button>
        <div class="row"><input aria-label="Hexkleur" maxlength="7" data-hex value="${values.color}">
        <input aria-label="Kleurkiezer" type="color" value="${values.color}"></div>
        <div class="palette">${this.presets.map((color,index) => `<button type="button" data-preset="${index}" style="background:${color}"
          title="${color} · dubbelklik om op te slaan" aria-label="Voorkeurkleur ${index+1}: ${color}"></button>`).join("")}</div>
      </div><div class="sliders">${sliders.join("")}</div></div>
      <div class="actions"><button type="button" data-reset>Sliders terugzetten</button></div>`;
    const root = this.styleBody;
    for (const button of root.querySelectorAll("[data-tab],[data-part]")) button.onclick = () => {
      if (button.dataset.tab) this.tab = button.dataset.tab;
      else if (this.tab === "bg") this.backgroundPart = button.dataset.part;
      else this.imagePart = button.dataset.part;
      this.renderStyleEditor();
      root.querySelector(`[${button.dataset.tab ? "data-tab" : "data-part"}="${button.dataset.tab || button.dataset.part}"]`)?.focus();
    };
    const select = root.querySelector("select");
    if (select) select.onchange = () => { this.gradientPart = select.value; this.renderStyleEditor(); root.querySelector("select").focus(); };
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
        try { localStorage.setItem("player-black/presets",JSON.stringify(this.presets)); } catch {}
        this.renderStyleEditor();
      };
    }
    for (const slider of root.querySelectorAll("[data-style]")) {
      const key = slider.dataset.style;
      slider.oninput = () => { root.querySelector(`[data-value="${key}"]`).textContent = slider.value + slider.dataset.unit; };
      slider.onchange = () => this.saveStyle(part,{[key]:Number(slider.value)});
      slider.ondblclick = () => this.saveStyle(part,{[key]:defaults[part][key]});
    }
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
customElements.define("player-black-card",PlayerBlackCard);
window.customCards ??= [];
window.customCards.push({type:"player-black-card",name:"Player Black",description:"Platenspeler, zenderpopup en gedeelde stijlinstellingen."});

class StationManagerCard extends HTMLElement {
  setConfig(_config) {
    if (this.shadowRoot) return;
    this.attachShadow({mode:"open"}).innerHTML = `<style>${css}
      ha-card{padding:14px;color:var(--primary-text-color)}</style>
      <ha-card><header class="header"><strong>Radiozender beheren</strong></header>
      <player-black-station-editor></player-black-station-editor></ha-card>`;
    if (this._hass) this.hass = this._hass;
  }
  set hass(value) {
    this._hass = value;
    if (this.shadowRoot) this.shadowRoot.querySelector("player-black-station-editor").hass = value;
  }
  static getStubConfig() { return {}; }
}
customElements.define("player-black-station-manager",StationManagerCard);
window.customCards.push({type:"player-black-station-manager",name:"Radiozender beheren",
  description:"Bewerk de centrale zenderlijst voor Player Black."});
