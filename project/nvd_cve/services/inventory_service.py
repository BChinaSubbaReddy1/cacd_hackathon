import psutil
import platform
import subprocess
import shutil

def get_system_inventory():
    os_name = platform.system()
    return [{
        "hostname": platform.node(),
        "os": f"{os_name} {platform.release()}",
        # physical vs logical cores
        "cpu_physical_cores": psutil.cpu_count(logical=False) or 0,
        "cpu_logical_cores": psutil.cpu_count(logical=True) or 0,
        "memory_gb": round(psutil.virtual_memory().total / 1e9, 2),
        "processes_count": len(list(psutil.process_iter())),
        "flaws": check_security_settings(os_name)
    }]

def check_security_settings(os_name):
    flaws = []
    try:
        if os_name == "Windows":
            # Firewall Check
            fw = subprocess.run(['powershell', '-ExecutionPolicy', 'Bypass', '-Command', 
                                 'Get-NetFirewallProfile | Select-Object -ExpandProperty Enabled'], 
                                capture_output=True, text=True)
            if "False" in fw.stdout: flaws.append("Windows Firewall is OFF")
            
            # Antivirus Check
            av = subprocess.run(['powershell', '-ExecutionPolicy', 'Bypass', '-Command', 
                                 'Get-MpComputerStatus | Select-Object -ExpandProperty AMRunning'], 
                                capture_output=True, text=True)
            if "False" in av.stdout: flaws.append("Antivirus (Windows Defender) is disabled")

        elif os_name == "Linux":
            if shutil.which("ufw"):
                res = subprocess.run(['sudo', 'ufw', 'status'], capture_output=True, text=True)
                if "inactive" in res.stdout.lower(): flaws.append("UFW Firewall is OFF")
    except Exception as e:
        flaws.append(f"Security Check Error: Run as Admin")
    return flaws