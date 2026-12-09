const fs = require('fs');

const existing = JSON.parse(fs.readFileSync('curriculum_data.json', 'utf8'));

existing.networks = {
  name: "Computer Networks",
  modules: {
    foundation: {
      title: "Network Foundations",
      lessons: [
        { id: "networks-101", title: "OSI & TCP/IP Models", topics: ["7 layers", "4 layers", "encapsulation", "PDU", "layer responsibilities", "cross-layer"] },
        { id: "networks-102", title: "Physical Layer & Media", topics: ["copper", "fiber", "wireless", "encoding", "modulation", "multiplexing", "standards"] },
        { id: "networks-103", title: "Data Link Layer", topics: ["framing", "error detection", "flow control", "MAC", "Ethernet", "WiFi", "PPP", "VLANs"] },
        { id: "networks-104", title: "Network Layer - IP", topics: ["IPv4/IPv6", "addressing", "subnetting", "CIDR", "routing", "ICMP", "ARP/NDP"] },
        { id: "networks-105", title: "Transport Layer", topics: ["TCP", "UDP", "ports", "connection management", "flow control", "congestion control", "QUIC"] },
        { id: "networks-106", title: "Application Layer Protocols", topics: ["DNS", "HTTP/1.1/2/3", "TLS", "SMTP", "FTP", "SSH", "DHCP", "NTP", "SNMP"] }
      ]
    },
    routing: {
      title: "Routing & Switching",
      lessons: [
        { id: "networks-201", title: "Routing Fundamentals", topics: ["static routing", "dynamic routing", "distance vector", "link state", "path vector"] },
        { id: "networks-202", title: "OSPF & IS-IS", topics: ["areas", "LSA types", "SPF", "designated router", "authentication", "fast convergence"] },
        { id: "networks-203", title: "BGP & Internet Routing", topics: ["eBGP/iBGP", "path attributes", "policy", "communities", "route reflectors", "RPKI"] },
        { id: "networks-204", title: "Advanced Switching", topics: ["STP/RSTP/MSTP", "VLANs", "trunking", "etherchannel", "stacking", "fabric"] },
        { id: "networks-205", title: "MPLS & Traffic Engineering", topics: ["labels", "LDP/RSVP-TE", "L3VPN", "L2VPN", "segment routing", "SR-TE"] },
        { id: "networks-206", title: "Data Center Networking", topics: ["spine-leaf", "VXLAN", "EVPN", "overlay", "underlay", "RoCE", "congestion control"] }
      ]
    },
    wireless: {
      title: "Wireless & Mobile Networks",
      lessons: [
        { id: "networks-301", title: "WiFi (802.11)", topics: ["PHY/MAC", "CSMA/CA", "channels", "MIMO", "OFDMA", "802.11ax/be", "roaming"] },
        { id: "networks-302", title: "Cellular Networks (4G/5G)", topics: ["LTE", "NR", "core network", "RAN", "handover", "QoS", "network slicing"] },
        { id: "networks-303", title: "IoT Wireless", topics: ["LoRaWAN", "Sigfox", "NB-IoT", "LTE-M", "Zigbee", "Thread", "Matter", "BLE"] },
        { id: "networks-304", title: "Satellite & Emerging", topics: ["LEO constellations", "Starlink", "OneWeb", "optical inter-satellite links", "6G research"] }
      ]
    },
    security: {
      title: "Network Security",
      lessons: [
        { id: "networks-401", title: "Network Security Fundamentals", topics: ["firewalls", "IDS/IPS", "VPN", "zero trust", "microsegmentation", "SASE"] },
        { id: "networks-402", title: "TLS/SSL & PKI", topics: ["certificates", "CA", "chain of trust", "TLS 1.3", "certificate pinning", "CT logs"] },
        { id: "networks-403", title: "DDoS & Mitigation", topics: ["volumetric", "protocol", "application layer", "scrubbing", "anycast", "rate limiting"] },
        { id: "networks-404", title: "Network Monitoring & Analysis", topics: ["NetFlow/sFlow", "packet capture", "Wireshark", "eBPF", "telemetry", "INT"] }
      ]
    },
    capstone: {
      title: "Capstone Projects",
      lessons: [
        { id: "networks-501", title: "Boss Battle: ISP Network Design", type: "boss", description: "Design tier-1 ISP backbone with BGP, MPLS, traffic engineering" },
        { id: "networks-502", title: "Boss Battle: Enterprise Network", type: "boss", description: "Multi-site enterprise with SD-WAN, security, redundancy" },
        { id: "networks-503", title: "Boss Battle: Data Center Fabric", type: "boss", description: "Clos fabric with VXLAN/EVPN, automation, telemetry" },
        { id: "networks-601", title: "Project: Network Simulator", type: "project", description: "Event-driven simulator for routing protocols" },
        { id: "networks-602", title: "Project: SDN Controller", type: "project", description: "OpenFlow controller with topology discovery" }
      ]
    }
  }
};

fs.writeFileSync('curriculum_data.json', JSON.stringify(existing, null, 2));
console.log('Added Networks curriculum');