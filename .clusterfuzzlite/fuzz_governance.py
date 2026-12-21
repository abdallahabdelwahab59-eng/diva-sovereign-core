#!/usr/bin/python3
import sys
import json
import atheris

def TestOneInput(data: bytes) -> None:
    fdp = atheris.FuzzedDataProvider(data)
    payload = fdp.ConsumeUnicodeNoSurrogates(256)
    try:
        parsed = json.loads(payload)
        if isinstance(parsed, dict):
            _ = str(parsed.get("spdxVersion", ""))
            _ = str(parsed.get("sovereign_policy", ""))
    except (ValueError, TypeError):
        pass

def main() -> None:
    atheris.Setup(sys.argv, TestOneInput)
    atheris.Fuzz()

if __name__ == "__main__":
    main()
