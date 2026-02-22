from flask import Flask, request, jsonify
from flask_cors import CORS
import subprocess
import platform
import os
import re

app = Flask(__name__)
CORS(app)

current_directory = os.getcwd()

BLOCKED_PATTERNS = [
    r"rm\s",
    r"shutdown",
    r"reboot",
    r"mkfs",
    r"dd\s",
    r"del\s",
    r"format"
]

def is_blocked(command: str) -> bool:
    for pattern in BLOCKED_PATTERNS:
        if re.search(pattern, command, re.IGNORECASE):
            return True
    return False

@app.route("/execute", methods=["POST"])
def execute():
    global current_directory

    data = request.json
    command = data.get("command", "").strip()

    if not command:
        return jsonify({"output": "No command entered."})

    if is_blocked(command):
        return jsonify({"output": "Blocked: Command violates demo safety policy."})

    # Handle cd manually
    if command.startswith("cd"):
        try:
            path = command[3:].strip()
            if path == "":
                current_directory = os.path.expanduser("~")
            else:
                new_path = os.path.abspath(os.path.join(current_directory, path))
                if os.path.isdir(new_path):
                    current_directory = new_path
                else:
                    return jsonify({"output": "Directory not found."})

            return jsonify({"output": f"Changed directory to:\n{current_directory}"})
        except Exception as e:
            return jsonify({"output": str(e)})

    try:
        result = subprocess.run(
            command,
            shell=True,
            cwd=current_directory,
            capture_output=True,
            text=True,
            timeout=5
        )
        output = result.stdout or result.stderr
    except subprocess.TimeoutExpired:
        output = "Command timed out."
    except Exception as e:
        output = str(e)

    return jsonify({"output": output})


@app.route("/system-info")
def info():
    return jsonify({
        "hostname": platform.node(),
        "os": platform.system(),
        "cwd": current_directory,
        "status": "Connected (Localhost Demo)"
    })


@app.route("/machines")
def machines():
    return jsonify({
        "hostname": platform.node(),
        "ip": "127.0.0.1",
        "os": platform.system()
    })


if __name__ == "__main__":
    app.run("127.0.0.1", 5000)