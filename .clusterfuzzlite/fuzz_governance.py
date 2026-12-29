import sys
import json
import atheris

def TestOneInput(data):
    try:
        text = data.decode("utf-8", errors="ignore")
        if text.startswith("{"):
            json.loads(text)
    except Exception:
        pass

def main():
    atheris.Setup(sys.argv, TestOneInput)
    atheris.Fuzz()

if __name__ == "__main__":
    main()
