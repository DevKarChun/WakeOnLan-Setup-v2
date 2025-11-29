from flask import Flask, jsonify
from flask_cors import CORS
import subprocess
import os
from dotenv import load_dotenv

# Load environment variables
load_dotenv()

PC_MAC = os.getenv("PC_MAC")
PC_IP = os.getenv("PC_IP")  # Internal network IP for WOL (e.g., 192.168.100.1)
PC_STATUS_IP = os.getenv("PC_STATUS_IP")  # Public network IP for status check (e.g., 192.168.0.153)
BROADCAST = os.getenv("BROADCAST")  # Internal network IP for WOL (e.g., 192.168.100.3)
PORT = int(os.getenv("PORT", 13579))  # Default to 13579 if not set

app = Flask(__name__)
CORS(app)  # Enable CORS for frontend connection

def is_online():
    """
    Check if PC is online by pinging via the public network (192.168.0.0/24).
    Uses PC_STATUS_IP (e.g., 192.168.0.153) for status check on public network.
    Falls back to PC_IP if PC_STATUS_IP is not configured.
    """
    # Use PC_STATUS_IP for status check (public network), fallback to PC_IP if not set
    status_ip = PC_STATUS_IP if PC_STATUS_IP else PC_IP
    if not status_ip:
        return False
    try:
        # Ping the PC's public network IP (192.168.0.153) for status check
        # This uses the public network (192.168.0.0/24) for status monitoring
        result = subprocess.run(
            ["ping", "-c", "1", status_ip],
            stdout=subprocess.DEVNULL,
            stderr=subprocess.DEVNULL,
            timeout=2
        )
        return result.returncode == 0
    except (subprocess.TimeoutExpired, FileNotFoundError, Exception):
        return False

@app.route("/status")
def status():
    # Status check uses PC_STATUS_IP (public network) if available, otherwise PC_IP
    status_ip = PC_STATUS_IP if PC_STATUS_IP else PC_IP
    if not status_ip:
        return jsonify({"online": False, "error": "PC_IP or PC_STATUS_IP not configured"}), 200
    return jsonify({"online": is_online()})

@app.route("/start")
def start():
    if not PC_MAC or not BROADCAST:
        return jsonify({"action": "start", "result": "error", "message": "PC_MAC or BROADCAST not configured"}), 400
    subprocess.run(["wakeonlan", "-i", BROADCAST, PC_MAC])
    return jsonify({"action": "start", "result": "sent"})


if __name__ == "__main__":
    app.run(host="0.0.0.0", port=PORT)
