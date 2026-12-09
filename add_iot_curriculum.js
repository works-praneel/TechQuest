const fs = require('fs');

// Load existing
const existing = JSON.parse(fs.readFileSync('curriculum_data.json', 'utf8'));

existing.iot = {
  name: "Internet of Things",
  modules: {
    foundation: {
      title: "IoT Fundamentals",
      lessons: [
        { id: "iot-101", title: "IoT Architecture & Protocols", topics: ["MQTT", "CoAP", "HTTP/WebSocket", "device-gateway-cloud", "edge computing"] },
        { id: "iot-102", title: "Microcontrollers & Embedded Systems", topics: ["ESP32", "STM32", "Raspberry Pi Pico", "RTOS", "bare metal", "power management"] },
        { id: "iot-103", title: "Sensors & Actuators", topics: ["temperature", "humidity", "motion", "pressure", "GPIO", "I2C", "SPI", "UART"] },
        { id: "iot-104", title: "Networking for IoT", topics: ["WiFi", "Bluetooth LE", "Zigbee", "Thread", "LoRaWAN", "NB-IoT", "5G"] },
        { id: "iot-105", title: "Device Provisioning & Identity", topics: ["X.509 certificates", "TLS/SSL", "device twins", "DPS", "secure element"] },
        { id: "iot-106", title: "Firmware Development", topics: ["C/C++ embedded", "Rust on embedded", "OTA updates", "bootloaders", "A/B partitions"] }
      ]
    },
    connectivity: {
      title: "Connectivity & Communication",
      lessons: [
        { id: "iot-201", title: "MQTT Deep Dive", topics: ["QoS levels", "retained messages", "last will", "persistent sessions", "bridging", "MQTT 5.0"] },
        { id: "iot-202", title: "CoAP & Lightweight Protocols", topics: ["RESTful IoT", "observe", "block-wise transfer", "DTLS", "resource discovery"] },
        { id: "iot-203", title: "LoRaWAN & LPWAN", topics: ["chirp spread spectrum", "gateways", "network server", "ADR", "classes A/B/C"] },
        { id: "iot-204", title: "Bluetooth Mesh & BLE", topics: ["GATT", "advertising", "mesh provisioning", "friend nodes", "low power nodes"] },
        { id: "iot-205", title: "Industrial Protocols", topics: ["Modbus", "OPC UA", "PROFINET", "EtherCAT", "TSN", "brownfield integration"] },
        { id: "iot-206", title: "Protocol Translation & Gateways", topics: ["edge gateways", "protocol converters", "data normalization", "unit conversion"] }
      ]
    },
    platforms: {
      title: "IoT Platforms & Cloud",
      lessons: [
        { id: "iot-301", title: "AWS IoT Core", topics: ["thing registry", "device shadows", "rules engine", "fleet indexing", "device defender"] },
        { id: "iot-302", title: "Azure IoT Hub & DPS", topics: ["device provisioning", "IoT Edge", "digital twins", "time series insights", "sphere"] },
        { id: "iot-303", title: "Google Cloud IoT", topics: ["Cloud IoT Core", "Edge TPU", "Dataflow", "Pub/Sub", "Vertex AI at edge"] },
        { id: "iot-304", title: "Open Source Platforms", topics: ["ThingsBoard", "Node-RED", "Home Assistant", "OpenHAB", "Eclipse IoT"] },
        { id: "iot-305", title: "Time Series Databases", topics: ["InfluxDB", "TimescaleDB", "QuestDB", "data retention", "downsampling", "compression"] },
        { id: "iot-306", title: "Edge Computing & Analytics", topics: ["AWS Greengrass", "Azure IoT Edge", "K3s on edge", "stream processing", "ML inference"] }
      ]
    },
    security: {
      title: "IoT Security",
      lessons: [
        { id: "iot-401", title: "IoT Threat Modeling", topics: ["STRIDE", "attack surfaces", "physical attacks", "side channels", "supply chain"] },
        { id: "iot-402", title: "Secure Boot & Firmware", topics: ["root of trust", "secure boot chain", "measured boot", "TPM", "TEE", "attestation"] },
        { id: "iot-403", title: "Network Security", topics: ["TLS/PKI", "certificate rotation", "mTLS", "network segmentation", "zero trust"] },
        { id: "iot-404", title: "Data Privacy & Compliance", topics: ["GDPR", "data minimization", "anonymization", "consent management", "data residency"] },
        { id: "iot-405", title: "Incident Response for IoT", topics: ["device forensics", "fleet quarantine", "OTA remediation", "post-mortem", "threat intel"] }
      ]
    },
    capstone: {
      title: "Capstone Projects",
      lessons: [
        { id: "iot-501", title: "Boss Battle: Industrial Monitoring System", type: "boss", description: "Build predictive maintenance for factory equipment" },
        { id: "iot-502", title: "Boss Battle: Smart City Sensor Network", type: "boss", description: "Deploy 1000+ sensors with LoRaWAN and real-time dashboard" },
        { id: "iot-503", title: "Boss Battle: Connected Vehicle Platform", type: "boss", description: "Telematics with OTA updates and fleet management" },
        { id: "iot-601", title: "Project: Smart Home Automation Hub", type: "project", description: "Local-first hub with Matter/Thread support" },
        { id: "iot-602", title: "Project: Environmental Monitoring Network", type: "project", description: "Air quality + weather station mesh network" },
        { id: "iot-603", title: "Project: Asset Tracking System", type: "project", description: "BLE + GPS + LoRaWAN for logistics tracking" }
      ]
    }
  }
};

fs.writeFileSync('curriculum_data.json', JSON.stringify(existing, null, 2));
console.log('Added IoT curriculum');