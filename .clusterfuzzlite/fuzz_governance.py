#!#!/usr/bin/python3
# SPDX-FileCopyrightText: 2026 DIVA Sovereign Core (Abdallah Abdelwahab)
# SPDX-License-Identifier: MIT

import sys
import json

try:
    import atheris
except ImportError:
    atheris = None


def TestOneInput(data: bytes) -> None:
    if atheris is not None:
        fdp = atheris.FuzzedDataProvider(data)
        payload = fdp.ConsumeUnicodeNoSurrogates(256)
    else:
        payload = data.decode("utf-8", errors="ignore")
    try:
        parsed = json.loads(payload)
        if isinstance(parsed, dict):
            _ = str(parsed.get("spdxVersion", ""))
            _ = str(parsed.get("sovereign_policy", ""))
    except (ValueError, TypeError):
        pass


def main() -> None:
    if atheris is not None:
        atheris.Setup(sys.argv, TestOneInput)
        atheris.Fuzz()


if __name__ == "__main__":
    main()

