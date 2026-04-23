import requests
import json
import uuid
import hashlib
import base64

# --- 1. FIXED URL (MUST HAVE PATH) ---
URL = "https://api.awstore.cloud" 
API_KEY = "sk-aw-d74c787c4a92a0601f1436a23cbbe198"
CLI_VERSION = "0.2.29"
SESSION_ID = str(uuid.uuid4())
PROMPT = "what is python?"

# Base64 client info for Windows spoofing
client_info = {
    "os": "Windows",
    "os_version": "10.0.22631",
    "platform": "win32",
    "arch": "x64",
    "runtime": "node",
    "runtime_version": "v20.11.0",
    "sdk_variant": "node",
    "sdk_version": "0.18.0"
}
encoded_client_info = base64.b64encode(json.dumps(client_info).encode()).decode()

def compute_billing_header(message, version):
    cch = hashlib.sha256(message.encode()).hexdigest()[:5]
    return f"cc_version={version}.0d9; cc_entrypoint=cli; cch={cch};"

headers = {
    "Content-Type": "application/json",
    "x-api-key": API_KEY,
    "anthropic-version": "2023-06-01",
    "x-anthropic-client-info": encoded_client_info,
    "x-stainless-os": "Windows",
    "x-stainless-platform": "win32",
    "x-stainless-arch": "x64",
    "x-stainless-runtime": "node",
    "User-Agent": f"claude-cli/{CLI_VERSION} (Windows_NT 10.0.22631; x64) node/20.11.0",
    "X-Claude-Code-Session-Id": SESSION_ID,
    "x-anthropic-billing-header": compute_billing_header(PROMPT, CLI_VERSION),
    "x-app": "cli",
    "anthropic-beta": "claude-code-20250219,interleaved-thinking-2025-05-14"
}

payload = {
    "model": "claude-3-7-sonnet-20250219",
    "max_tokens": 1024,
    "messages": [{"role": "user", "content": PROMPT}],
    "stream": True
}

print(f"Connecting to {URL}...")

# --- 2. ADDED ERROR HANDLING ---
try:
    with requests.post(URL, headers=headers, json=payload, stream=True, timeout=30) as r:
        if r.status_code != 200:
            print(f"Status: {r.status_code}")
            print(f"Response: {r.text}")
            exit()

        for line in r.iter_lines():
            if line:
                decoded = line.decode("utf-8")
                # print(decoded) # Uncomment this if you still see nothing to debug raw data
                if decoded.startswith("data: "):
                    data = decoded[6:]
                    if data.strip() == "[DONE]": 
                        break
                    try:
                        obj = json.loads(data)
                        # Handle content_block_delta (streaming text)
                        if obj.get("type") == "content_block_delta":
                            delta = obj.get("delta", {})
                            if "text" in delta:
                                print(delta["text"], end="", flush=True)
                        # Handle message_start or other types if needed
                    except json.JSONDecodeError:
                        continue
except Exception as e:
    print(f"\nRequest failed: {e}")

print("\nStream finished.")
