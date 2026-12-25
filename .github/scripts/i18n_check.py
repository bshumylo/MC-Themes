#!/usr/bin/env python3
"""i18n_check.py: read-only check of EspoCRM extension translations.

Usage: python i18n_check.py <repo-dir>   (python3 on Linux)
Exit code: 0 = PASS, 1 = FAIL, 2 = wrong arguments. Python standard library only.

Rules:
- en_US is the source language.
- uk_UA and pl_PL are required: the same files and the same keys as en_US,
  and no empty text where en_US has text.
- Other languages are optional: valid JSON, no keys that en_US does not have,
  no empty text. Missing keys are allowed (EspoCRM shows the en_US text).
"""
import json
import re
import sys
from pathlib import Path

SOURCE = "en_US"
REQUIRED = ("uk_UA", "pl_PL")
LANG_RE = re.compile(r"^[a-z]{2}_[A-Z]{2}$")
I18N_GLOB = "src/files/custom/Espo/Modules/*/Resources/i18n"


def flatten(data, prefix=""):
    """Return {dotted.key: leaf value}. A dict is a branch; anything else is a leaf."""
    out = {}
    for key, value in data.items():
        path = f"{prefix}.{key}" if prefix else str(key)
        if isinstance(value, dict) and value:
            out.update(flatten(value, path))
        else:
            out[path] = value
    return out


def load(path):
    """Return (flat dict, error text or None)."""
    try:
        data = json.loads(path.read_bytes().decode("utf-8"))
    except OSError as exc:
        return None, f"cannot read file ({exc.__class__.__name__})"
    except (UnicodeDecodeError, ValueError) as exc:
        return None, f"invalid JSON or not UTF-8 ({exc.__class__.__name__}: {exc})"
    if not isinstance(data, dict):
        return None, "top level is not a JSON object"
    return flatten(data), None


def is_empty(value):
    if isinstance(value, str):
        return not value.strip()
    return value is None or value == {} or value == []


def json_files(folder):
    return sorted(f for f in folder.glob("*.json") if f.is_file())


def check_repo(repo):
    """Return (errors, notes). Each item is one text line."""
    errors, notes = [], []
    if not Path(repo).is_dir():
        errors.append(f"repository folder not found: {repo}")
        return errors, notes
    roots = sorted(Path(repo).glob(I18N_GLOB))
    if not roots:
        errors.append(f"no i18n folder ({I18N_GLOB})")
        return errors, notes
    for root in roots:
        module = root.parent.parent.name
        src_dir = root / SOURCE
        if not src_dir.is_dir():
            errors.append(f"{module}: {SOURCE} folder is missing")
            continue
        source, broken = {}, set()
        for f in json_files(src_dir):
            flat, err = load(f)
            if err:
                errors.append(f"{module}/{SOURCE}/{f.name}: {err}")
                broken.add(f.name)
            else:
                source[f.name] = flat
        langs = {d.name for d in root.iterdir() if d.is_dir() and d.name != SOURCE}
        for lang in REQUIRED:
            if lang not in langs:
                errors.append(f"{module}: required language {lang} is missing")
        for lang in sorted(langs):
            required = lang in REQUIRED
            if not LANG_RE.match(lang):
                errors.append(f"{module}/{lang}: folder name is not ll_CC (example: de_DE)")
                continue
            lang_dir = root / lang
            for name in sorted(set(source) | broken):
                if required and not (lang_dir / name).is_file():
                    errors.append(f"{module}/{lang}/{name}: file is missing")
            for f in json_files(lang_dir):
                tag = f"{module}/{lang}/{f.name}"
                if f.name in broken:
                    continue
                flat, err = load(f)
                if err:
                    errors.append(f"{tag}: {err}")
                    continue
                base = source.get(f.name)
                if base is None:
                    errors.append(f"{tag}: file is not in {SOURCE}")
                    continue
                extra = sorted(set(flat) - set(base))
                missing = sorted(set(base) - set(flat))
                empty = sorted(k for k, v in flat.items()
                               if is_empty(v) and k in base and not is_empty(base[k]))
                for k in extra:
                    errors.append(f"{tag}: key not in {SOURCE}: {k}")
                for k in empty:
                    errors.append(f"{tag}: empty text: {k}")
                if missing:
                    line = f"{tag}: {len(missing)} key(s) missing: " + ", ".join(missing[:5])
                    (errors if required else notes).append(line)
    return errors, notes


def summary(repo):
    """One-line result for mc_check.py: (ok, note)."""
    errors, notes = check_repo(repo)
    first = errors[0] if errors else (notes[0] if notes else "")
    more = f" (+{len(errors) - 1} more)" if len(errors) > 1 else ""
    return not errors, first + more


def main(argv):
    if len(argv) != 2:
        print("Usage: python i18n_check.py <repo-dir>")
        return 2
    errors, notes = check_repo(argv[1])
    for line in errors:
        print(f"FAIL  {line}")
    for line in notes:
        print(f"NOTE  {line}")
    print(f"i18n: {'FAIL' if errors else 'PASS'} ({len(errors)} error(s), {len(notes)} note(s))")
    return 1 if errors else 0


if __name__ == "__main__":
    sys.exit(main(sys.argv))
