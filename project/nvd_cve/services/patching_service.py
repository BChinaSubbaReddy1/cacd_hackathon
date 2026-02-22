# services/patching_service.py
from datetime import datetime
import requests

# URL of external AI microservice
AI_URL = "http://localhost:8080/api/ai/analyze"

def generate_patch_script(cve=None, asset=None, manual=None):
    """Return a bash remediation script, using AI if possible.

    The AI microservice is queried first; if it fails or is unreachable the
    function falls back to a rudimentary template built from known flaws and
    CVE info.  A `manual` text string may be provided when the user wants to
    describe an issue by hand rather than relying on CVE/asset records.
    An outer try/except ensures we never propagate errors up to the caller.
    """
    try:
        # AI call
        prompt = """
Act as a Senior DevOps and Cybersecurity Engineer.
Generate a professional Bash script to remediate, reproduce, or analyze the
following system flaws, vulnerabilities, or runtime errors.  If possible include
commands that demonstrate the issue as well as steps to fix it.
"""
        if cve:
            prompt += (
                f"\nTarget CVE: {cve.get('id')} - {cve.get('description','')}\n"
                f"Risk Level: {cve.get('risk','unknown')}\n"
                f"CVSS Score: {cve.get('cvss','n/a')}\n"
                f"Likelihood: {cve.get('likelihood','n/a')}\n"
                f"Attack Path: {cve.get('attackPath','n/a')}\n"
            )
        if asset:
            prompt += (
                f"\nHostname: {asset.get('hostname')}\n"
                f"Operating System: {asset.get('os')}\n"
                f"Detected Flaws: {', '.join(asset.get('flaws', [])) or 'None'}\n"
            )
        if manual:
            prompt += f"\nAdditional user description: {manual}\n"
        prompt += """

Requirements:
- Use appropriate package manager or commands for the OS (apt, yum, etc.).
- Add comments explaining what each command does.
- Include an 'echo' statement at the start and end.
- If asked, show how to reproduce or trigger the error/vulnerability.
- Return ONLY the code for the script, no extra text.
"""
        resp = requests.post(AI_URL, json={"prompt": prompt}, timeout=20)
        if resp.ok:
            data = resp.json()
            script = data.get("content") if isinstance(data, dict) else data
            if isinstance(script, str):
                script = script.replace("```bash", "").replace("```", "").strip()
                return script
    except Exception as exc:
        print(f"AI service call failed: {exc}")

    # fallback static template
    timestamp = datetime.now().strftime("%Y-%m-%d %H:%M:%S")
    script_lines = [f"#!/bin/bash",
                    f"# Patch Script for {asset['hostname'] if asset else 'Unknown host'}",
                    f"# OS: {asset['os'] if asset else 'Unknown'}",
                    f"# Generated: {timestamp}",
                    ]
    if manual:
        script_lines.append(f"# User description: {manual}")
    script_lines.extend(["",
                    'echo "[*] Starting remediation..."'])

    # ---- System Flaw Fixes ----
    if asset:
        # handle URL checks first
        if asset.get("urls"):
            for u in asset["urls"]:
                script_lines.append(f'echo "[*] Checking {u} for issues..."')
                script_lines.append(f'curl -I {u} || echo "Failed to reach {u}"')
        for flaw in asset.get("flaws", []):
            if "Firewall is OFF" in flaw:
                script_lines.append('echo "[!] Enabling Firewall..."')
                if "Windows" in asset.get("os", ""):
                    script_lines.append('powershell -Command "Set-NetFirewallProfile -Profile Domain,Public,Private -Enabled True"')
                else:
                    script_lines.append('sudo ufw enable')
            if "Antivirus is disabled" in flaw:
                script_lines.append('echo "[!] Antivirus check required (manual verification)"')
            if "SELinux is DISABLED" in flaw:
                script_lines.append('sudo setenforce 1')
            if "Low available memory" in flaw:
                script_lines.append('sudo swapoff -a && sudo swapon -a')
            if "Outdated package" in flaw:
                script_lines.append('sudo apt-get update && sudo apt-get upgrade -y')

    # ---- CVE Fixes ----
    if cve:
        script_lines.append(f'echo "[*] Applying patch for {cve.get("id", "Unknown CVE")}"')
        patch_pkg = f'security-patch-{cve.get("id", "").replace("-", "")}-v1'
        script_lines.append(f'sudo apt-get install --only-upgrade {patch_pkg} -y')

    script_lines.append('echo "[+] Remediation Complete."')
    return "\n".join(script_lines)