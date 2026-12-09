const fs = require('fs');

const existing = JSON.parse(fs.readFileSync('curriculum_data.json', 'utf8'));

existing.cybersecurity = {
  name: "Cyber Security",
  modules: {
    foundation: {
      title: "Security Foundations",
      lessons: [
        { id: "cybersecurity-101", title: "CIA Triad & Security Principles", topics: ["confidentiality", "integrity", "availability", "defense in depth", "least privilege"] },
        { id: "cybersecurity-102", title: "Network Security Fundamentals", topics: ["TCP/IP vulnerabilities", "firewalls", "IDS/IPS", "VPN", "network segmentation"] },
        { id: "cybersecurity-103", title: "Cryptography Essentials", topics: ["symmetric/asymmetric", "hash functions", "PKI", "TLS/SSL", "certificate management"] },
        { id: "cybersecurity-104", title: "Operating System Security", topics: ["Windows hardening", "Linux hardening", "macOS security", "kernel exploits", "privilege escalation"] },
        { id: "cybersecurity-105", title: "Web Application Security", topics: ["OWASP Top 10", "XSS", "CSRF", "SQL injection", "SSRF", "authentication flaws"] },
        { id: "cybersecurity-106", title: "Security Frameworks & Standards", topics: ["NIST CSF", "ISO 27001", "SOC 2", "CIS Controls", "MITRE ATT&CK"] }
      ]
    },
    offensive: {
      title: "Offensive Security",
      lessons: [
        { id: "cybersecurity-201", title: "Reconnaissance & OSINT", topics: ["passive/active recon", "subdomain enumeration", "shodan", "certificate transparency", "GitHub dorks"] },
        { id: "cybersecurity-202", title: "Vulnerability Scanning & Assessment", topics: ["Nessus", "OpenVAS", "Nuclei", "CVSS scoring", "false positive reduction"] },
        { id: "cybersecurity-203", title: "Exploitation Fundamentals", topics: ["buffer overflows", "ROP chains", "shellcode", "ASLR bypass", "DEP bypass", "CFG bypass"] },
        { id: "cybersecurity-204", title: "Post-Exploitation & Persistence", topics: ["credential dumping", "lateral movement", "pivoting", "C2 frameworks", "living off the land"] },
        { id: "cybersecurity-205", title: "Web App Penetration Testing", topics: ["Burp Suite", "authentication testing", "authorization testing", "business logic flaws", "API testing"] },
        { id: "cybersecurity-206", title: "Wireless & Physical Security", topics: ["WiFi hacking", "RFID/NFC cloning", "badge cloning", "lock picking", "social engineering"] }
      ]
    },
    defensive: {
      title: "Defensive Security",
      lessons: [
        { id: "cybersecurity-301", title: "SIEM & Log Analysis", topics: ["Splunk", "Elastic Stack", "Sigma rules", "correlation rules", "alert tuning", "threat hunting"] },
        { id: "cybersecurity-302", title: "Endpoint Detection & Response (EDR)", topics: ["EDR architecture", "kernel callbacks", "ETW", "behavioral detection", "EDR evasion"] },
        { id: "cybersecurity-303", title: "Network Traffic Analysis", topics: ["Zeek", "Suricata", "PCAP analysis", "encrypted traffic analysis", "DNS tunneling detection"] },
        { id: "cybersecurity-304", title: "Incident Response & Forensics", topics: ["NIST IR lifecycle", "memory forensics", "disk forensics", "malware analysis", "timeline analysis"] },
        { id: "cybersecurity-305", title: "Threat Intelligence", topics: ["TTPs", "IOCs", "ATT&CK mapping", "threat intel platforms", "sharing (ISACs/ISAOs)"] },
        { id: "cybersecurity-306", title: "Vulnerability Management", topics: ["patch management", "risk-based prioritization", "exploit prediction", "SLAs", "compensating controls"] }
      ]
    },
    specialized: {
      title: "Specialized Domains",
      lessons: [
        { id: "cybersecurity-401", title: "Cloud Security (AWS/Azure/GCP)", topics: ["IAM", "cloudtrail", "guardduty", "security hub", "CSPM", "CWPP"] },
        { id: "cybersecurity-402", title: "Container & Kubernetes Security", topics: ["container escape", "admission controllers", "pod security standards", "falco", "kyverno"] },
        { id: "cybersecurity-403", title: "Mobile Application Security", topics: ["iOS/Android internals", "jailbreak/root detection", "certificate pinning", "Frida", "obfuscation"] },
        { id: "cybersecurity-404", title: "Blockchain & Smart Contract Security", topics: ["reentrancy", "flash loans", "oracle manipulation", "formal verification", "fuzzing"] },
        { id: "cybersecurity-405", title: "OT/ICS/SCADA Security", topics: ["Purdue model", "ICS protocols", "air gaps", "IT/OT convergence", "Stuxnet analysis"] }
      ]
    },
    capstone: {
      title: "Capstone Projects",
      lessons: [
        { id: "cybersecurity-501", title: "Boss Battle: Red Team Engagement", type: "boss", description: "Full-scope red team operation with reporting" },
        { id: "cybersecurity-502", title: "Boss Battle: Blue Team Defense", type: "boss", description: "Detect and respond to simulated APT campaign" },
        { id: "cybersecurity-503", title: "Boss Battle: Purple Team Exercise", type: "boss", description: "Collaborative attack/defense with detection validation" },
        { id: "cybersecurity-601", title: "Project: Build a SOC Dashboard", type: "project", description: "Custom SIEM with detection rules and playbooks" },
        { id: "cybersecurity-602", title: "Project: Malware Analysis Lab", type: "project", description: "Automated sandbox with static/dynamic analysis" },
        { id: "cybersecurity-603", title: "Project: Vulnerability Management Platform", type: "project", description: "Risk-based VM with asset inventory and remediation tracking" }
      ]
    }
  }
};

fs.writeFileSync('curriculum_data.json', JSON.stringify(existing, null, 2));
console.log('Added Cybersecurity curriculum');