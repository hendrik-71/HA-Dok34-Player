"""HendrikPlayer shared dashboard settings."""

import asyncio
import re
from pathlib import Path
from urllib.parse import urlsplit

import probatio

from homeassistant.components import frontend, websocket_api
from homeassistant.components.http import StaticPathConfig
from homeassistant.core import callback
from homeassistant.helpers import config_validation as cv
from homeassistant.helpers.storage import Store

DOMAIN = "hendrikplayer"
CONFIG_SCHEMA = cv.empty_config_schema(DOMAIN)
ASSET_URL = "/hendrikplayer/hendrikplayer.js"
ASSET_VERSION = "0.2.0"
EVENT = "hendrikplayer_updated"
COLOR = re.compile(r"#[a-fA-F0-9]{6}\Z")
GRADIENT = ("start", "middle", "end", "glowLeft", "glowRight", "text", "controls", "stations", "volume", "textOutline")
EFFECTS = ("lines", "lp", "glow", "border")
ROTATING = set(GRADIENT) | {"lines", "lp"}


def valid_url(value, *, icon=False):
    if not isinstance(value, str) or len(value) > 2048 or any(c.isspace() for c in value):
        return False
    try:
        parsed = urlsplit(value)
    except ValueError:
        return False
    if parsed.scheme in {"http", "https"} and parsed.netloc:
        return True
    return icon and (not value or value.startswith("/local/")) or (
        not icon and parsed.scheme in {"media-source", "x-rincon-mp3radio"} and bool(parsed.netloc)
    )


def stations_from(value):
    if not isinstance(value, list) or len(value) > 200:
        raise ValueError("Gebruik maximaal 200 zenders.")
    stations = []
    seen = set()
    for row in value:
        if not isinstance(row, dict):
            raise ValueError("Ongeldige zender.")
        name, stream, icon = (row.get(key, "") for key in ("name", "stream", "icon"))
        if not isinstance(name, str) or not 1 <= len(name.strip()) <= 80:
            raise ValueError("Vul per zender een naam van maximaal 80 tekens in.")
        if not valid_url(stream) or not valid_url(icon, icon=True) or stream in seen:
            raise ValueError("Controleer de stream- en logo-URL's. Iedere stream moet uniek zijn.")
        seen.add(stream)
        stations.append({"name": name.strip(), "stream": stream, "icon": icon})
    return stations


def style_from(part, patch):
    if part not in (*GRADIENT, *EFFECTS) or not patch:
        raise ValueError("Onbekend stijlonderdeel.")
    ranges = {"brightness": ((-100, 100) if part in GRADIENT or part in {"glow", "border"} else (0, 100))}
    if part in GRADIENT:
        ranges.update(opacity=(0, 100), **({"volumeOpacity": (0, 100)} if part == "controls" else {}))
    if part in {"lines", "lp"}:
        ranges.update(opacity=(0, 100), width=(0.5, 6))
    if part == "border":
        ranges["width"] = (0, 20)
    if part == "glow":
        ranges["intensity"] = (-100, 100)
    if part in ROTATING:
        ranges["speed"] = (1, 30)
    for key, value in patch.items():
        if key == "color" and isinstance(value, str) and COLOR.fullmatch(value):
            continue
        if key == "rotate" and part in ROTATING and type(value) is bool:
            continue
        if key in ranges and type(value) in (float, int) and ranges[key][0] <= value <= ranges[key][1]:
            continue
        raise ValueError(f"Ongeldige stijlwaarde voor {part}.{key} ({str(value)[:48]}).")
    return patch


async def async_setup(hass, config):
    """Keep the original YAML activation path working."""
    if DOMAIN in config:
        await _async_ensure_runtime(hass)
    return True


async def async_setup_entry(hass, entry):
    """Activate the shared runtime from the Home Assistant UI."""
    await _async_ensure_runtime(hass)
    return True


async def _async_ensure_runtime(hass):
    """Register global HTTP and WebSocket routes at most once per restart."""
    state = hass.data.setdefault(DOMAIN, {"lock": asyncio.Lock(), "ready": False})
    async with state["lock"]:
        if not state["ready"]:
            await _async_initialize(hass)
            state["ready"] = True


async def _async_initialize(hass):
    """Load persistent data and register the card and WebSocket API."""
    store = Store(hass, 1, DOMAIN)
    data = await store.async_load()
    if data is None:
        data = await Store(hass, 1, "player_black").async_load()
        if data is not None:
            await store.async_save(data)
    if data is None:
        data = {"stations": [], "station_revision": 0, "styles": {}}
    lock = asyncio.Lock()
    asset = Path(__file__).with_name("hendrikplayer.js")
    await hass.http.async_register_static_paths([StaticPathConfig(ASSET_URL, str(asset), False)])
    frontend.add_extra_js_url(hass, f"{ASSET_URL}?v={ASSET_VERSION}")

    async def commit(next_data):
        nonlocal data
        await store.async_save(next_data)
        data = next_data
        hass.bus.async_fire(EVENT)

    @websocket_api.websocket_command({"type": "hendrikplayer/get"})
    @websocket_api.async_response
    async def get_state(hass, connection, msg):
        connection.send_result(msg["id"], data)

    @websocket_api.websocket_command({"type": "hendrikplayer/subscribe"})
    @websocket_api.async_response
    async def subscribe(hass, connection, msg):
        @callback
        def forward(_event):
            connection.send_message(websocket_api.event_message(msg["id"], data))

        connection.subscriptions[msg["id"]] = hass.bus.async_listen(EVENT, forward)
        connection.send_result(msg["id"], data)
        forward(None)

    @websocket_api.require_admin
    @websocket_api.websocket_command({
        "type": "hendrikplayer/stations",
        probatio.Required("stations"): list,
        probatio.Required("revision"): int,
    })
    @websocket_api.async_response
    async def save_stations(hass, connection, msg):
        try:
            stations = stations_from(msg["stations"])
            async with lock:
                if msg["revision"] != data["station_revision"]:
                    raise ValueError("De zenderlijst is intussen gewijzigd. Vernieuw de lijst en probeer opnieuw.")
                await commit({**data, "stations": stations, "station_revision": data["station_revision"] + 1})
        except ValueError as error:
            connection.send_error(msg["id"], "invalid_format", str(error))
            return
        connection.send_result(msg["id"], data)

    @websocket_api.require_admin
    @websocket_api.websocket_command({
        "type": "hendrikplayer/style",
        probatio.Required("part"): str,
        probatio.Required("patch"): dict,
    })
    @websocket_api.async_response
    async def save_style(hass, connection, msg):
        try:
            part = msg["part"]
            patch = style_from(part, msg["patch"])
            async with lock:
                styles = data["styles"]
                await commit({**data, "styles": {**styles, part: {**styles.get(part, {}), **patch}}})
        except ValueError as error:
            connection.send_error(msg["id"], "invalid_format", str(error))
            return
        connection.send_result(msg["id"], data)

    for command in (get_state, subscribe, save_stations, save_style):
        websocket_api.async_register_command(hass, command)
