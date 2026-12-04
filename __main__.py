"""Self-contained Player Black installer. Run the release ZIP with Python."""

import argparse
import os
from pathlib import Path
import re
import shutil
import subprocess
import sys
import tempfile
from zipfile import ZipFile

COMPONENT = Path("custom_components/player_black")
FILES = ("__init__.py", "manifest.json", "player-black.js")


def atomic_write(path, data):
    with tempfile.NamedTemporaryFile(dir=path.parent, delete=False) as handle:
        temp = Path(handle.name)
    try:
        if path.exists():
            shutil.copymode(path, temp)
        else:
            temp.chmod(0o644)
        temp.write_bytes(data)
        os.replace(temp, path)
    finally:
        temp.unlink(missing_ok=True)


def install(config, archive, validate=None):
    root = config.expanduser().resolve(strict=True)
    yaml = root / "configuration.yaml"
    original = yaml.read_bytes()
    text = original.decode("utf-8-sig")
    target = root / COMPONENT
    for path in (yaml, target.parent, target):
        if path.is_symlink():
            raise ValueError(f"Verwijzing naar een andere locatie: {path}")
    if not target.is_dir() and re.search(r"(?m)^[\"']?player_black[\"']?\s*:", text):
        raise ValueError("configuration.yaml bevat al Player Black, maar de integratiemap ontbreekt.")
    with ZipFile(archive) as package:
        contents = {target / name: package.read((COMPONENT / name).as_posix()) for name in FILES}
    for path in contents:
        if path.is_symlink():
            raise ValueError(f"Verwijzing naar een andere locatie: {path}")
    originals = {path: path.read_bytes() if path.exists() else None for path in contents}
    backup = root / "configuration.yaml.before-player-black"
    if not re.search(r"(?m)^[\"']?player_black[\"']?\s*:", text):
        try:
            with backup.open("xb") as file:
                file.write(original)
            shutil.copymode(yaml, backup)
        except FileExistsError:
            pass
        newline = b"\r\n" if b"\r\n" in original else b"\n"
        contents[yaml] = original + (b"" if not original or original.endswith(b"\n") else newline) + newline + b"player_black:" + newline
        originals[yaml] = original
    target.mkdir(parents=True, exist_ok=True)
    written = []
    try:
        for path, data in contents.items():
            if originals[path] == data:
                continue
            atomic_write(path, data)
            written.append(path)
        if validate is not None:
            validate()
    except BaseException:
        for path in reversed(written):
            previous = originals[path]
            if previous is None:
                path.unlink()
            else:
                atomic_write(path, previous)
        raise


def main():
    parser = argparse.ArgumentParser(description="Installeer Player Black op Home Assistant.")
    parser.add_argument("--config", type=Path, default=Path("/config"), help="Home Assistant-configuratiemap")
    parser.add_argument("--no-restart", action="store_true", help="Laat Home Assistant na installatie draaien")
    parser.add_argument("--guide", action="store_true", help="Toon de installatie- en testhandleiding")
    args = parser.parse_args()
    package = Path(sys.argv[0]).resolve()
    if args.guide:
        if not sys.stdout.isatty():
            sys.stdout.reconfigure(encoding="utf-8")
        with ZipFile(package) as archive:
            print(archive.read("README.md").decode())
        return 0
    ha = shutil.which("ha") if args.config.resolve() == Path("/config").resolve() else None
    try:
        def verify():
            if ha:
                subprocess.run([ha, "core", "check"], check=True, timeout=180)

        install(args.config, package, verify)
        print("Player Black is geïnstalleerd.")
        if ha and not args.no_restart:
            subprocess.run([ha, "core", "restart"], check=True, timeout=180)
            print("Home Assistant is herstart.")
        else:
            print("Herstart Home Assistant om Player Black te laden.")
    except (OSError, ValueError, subprocess.SubprocessError) as error:
        print(f"Installatie of herstart afgebroken: {error}", file=sys.stderr)
        return 1
    print("Ververs de browser. Kies Player Black onder Kaart toevoegen en selecteer je mediaspeler.")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
