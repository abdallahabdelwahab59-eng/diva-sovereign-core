
📑 DIVA Sovereign Platform - Radar UI/UX & Pricing Specification File

Version: 2.0.0 (Production-Ready / Scalable Architecture)
Target: AI Front-End Code Generators (React 18 + Vite 5 + Axios)

1. Core Architectural Strategy (The Plug-and-Play Rule)

• Dynamic Rendering: The front-end MUST NOT hardcode the 18 radars. It must fetch the array dynamically from the Cloudflare D1 Database log tables (radar_audit_logs).
• Future Scalability: If a new radar ID (e.g., Radar 19, 20) appears in the database telemetry, the UI must automatically generate a new monitoring card, assign it to its designated category, and apply the pricing/theming rules below without modifying the source code.

2. Telemetry & Data Schema Reference (Single Source of Truth)

Every radar entity returned from the backend dynamic API stream contains the following exact JSON properties that the UI must bind to:
• id (Integer): Unique identifier (e.g., 1 to 18+).
• radar_name (String): Enterprise name (e.g., 'ME Core', 'Quantum Encryption Stream').
• status (String): Enumerated system health status. MUST strictly be: HEALTHY, DEGRADED, or DOWN.
• statusCode (Integer): Network HTTP response code (e.g., 200, 401, 403, 503).
• latency (Float/Real): Query processing time measured in milliseconds (ms).
• error_message (String|Null): Text detailing system fault if status is not HEALTHY.
• risk_assessment (Object): Security telemetry data containing:
	• bot_behavior_score (Integer): Value from 0 to 100 representing automation certainty.
	• mitigation_action (String): Adaptive defense automated response: ALLOWED, CHALLENGE_CAPTCHA, or BLOCKED.

3. Global UI/UX Visual States & Conditional Theming Rules

The AI generator must strictly implement three visual themes based on the dynamic data states:

A. Green State (Optimal Health)

• Trigger Conditions: status === 'HEALTHY' AND statusCode === 200 AND latency <= 300.
• UI Representation: Radar card displays a subtle, continuous glowing green pulse animation. Text metrics utilize emerald green color styling.

B. Orange State (Degraded Performance / Warning)

• Trigger Conditions: status === 'DEGRADED' OR statusCode === 401 OR latency > 300.
• UI Representation: Card flashes a persistent warm amber tint. Displays a warning banner inside the card. Example: If 401, display "Authentication Token Missing". If latency > 300, display "High Latency Overhead".

C. Red State (System Down / Critical Threat)

• Trigger Conditions: status === 'DOWN' OR statusCode === 503 OR mitigation_action === 'BLOCKED'.
• UI Representation: Crimson red border overlays the card with a fast-blinking emergency indicator. Displays an immediate action button: "Initiate Emergency System Core Recovery".

4. Multi-Tenant Pricing Engine & Access Control Rules

The UI must query the customer subscription profile (plan_id) to control radar access visibility and upsell triggers automatically:
• Startup Plan (plan_id: "startup")
	• Access: Limited strictly to Core Guard Radars (IDs 1 through 5).
	• UI Action: Radars 6 to 18+ must be overlaid with a sleek, semi-transparent frosted-glass blur filter. A padlock icon must be displayed with a Call-to-Action button: "Upgrade to Pro/Enterprise to unlock Quantum Stream telemetry".
• Professional Plan (plan_id: "pro")
	• Access: Unlocks Advanced Network & Performance Radars (IDs 1 through 12).
	• UI Action: Radars 13 to 18+ remain locked under the premium upsell layer.
• Sovereign Enterprise Plan (plan_id: "enterprise")
	• Access: Full unfettered real-time access to all 18+ radars, including Revenue Tracker (12), Financial Stream (5), and Master Conductor (18).
• Pay-As-You-Go Addons (Future-Proof Rule):
	• For any standalone unclassified radar introduced beyond the base package, check if the customer profile allows individual add-ons. If not authorized, display a billing prompt: "Activate this standalone node for $50/month".

5. Standardized Charts & Visual Component Mapping

The UI layout must automatically group data arrays into three dedicated dashboard views using specific chart mechanics:

1. Performance View (Time-Series Metric Analytics)

• Target Radars: Performance and speed monitoring nodes (e.g., Latency Monitor, Edge Optimizer).
• Component: Real-Time Line Chart (X-Axis: Time, Y-Axis: Latency in ms).
• Rule: Draw a horizontal red dotted threshold baseline at exactly 300ms. Any data point crossing above this baseline triggers an automatic alert log on the user dashboard.

2. Security Shield View (Threat Assessment Distribution)

• Target Radars: Security and AI threat filters (e.g., Threat Detector, Security Shield, API Gateway).
• Component: Donut/Handoff Chart (Percentage Split out of 100%).
• Rule: Dynamically slice the chart into color segments representing the threat telemetry breakdown: Safe Traffic (Blue), Bot Behavior Pattern (Red), Geopolitical IP Risk (Yellow).

3. Fintech Executive View (Volume & Mitigation Volatility)

• Target Radars: Financial monitors and governance validators (e.g., Revenue Tracker, Financial Stream, Compliance Audit).
• Component: Grouped Vertical Bar Chart.
• Rule: Display parallel monthly bars comparing total volume of clean requests (ALLOWED via green bars) versus total volume of attacks repelled (BLOCKED via solid red bars) to explicitly visualize saved infrastructure server costs.
---

## 6. Sovereign Service Level Agreement (SLA) & Payment Gateway Compliance
This section outlines the legally binding technical thresholds required for enterprise payment routing and platform compliance:
* **Uptime Guarantee (Sovereign Core):** The platform guarantees a **99.99% operational uptime** for all Core Guard and Security Radars (IDs 1-5).
* **Latency Breach Protocol:** If the cumulative network latency crosses the **300ms threshold** for more than 15 consecutive minutes, the system logs a `DEGRADED` state and automatically triggers a compliance refund telemetry node.
* **Data Sovereignty Compliance:** All data logs processed by the 18 radars must be encapsulated and stored within the client's verified regional D1 Shard database (`tenant_data_residency_policies`). No unencrypted telemetry is allowed to cross sovereign borders.
* **Liability & Mitigation Clause:** The platform acts as an automated adaptive perimeter filter. It repels automated attacks based on the `bot_behavior_score`. The platform holds zero liability for origin server vulnerabilities outside the `diva-smart-city-gateway` control plane.
## 7. Functional Inventory & Operational Descriptions of the 18 Radars

### 📦 Bundle 1: Core Guard & Network Edge (Included in Startup, Pro, Enterprise Plans)
* **Radar 01 - ME Core:** Monitors the foundational telemetry metrics and CPU/Memory vitality of the Middle East primary server cluster.
* **Radar 02 - Quantum Encryption Stream:** Verifies the cryptographic integrity of advanced quantum-encrypted end-to-end data pipelines.
* **Radar 03 - North America Gateway:** Inspects incoming network traffic and structural requests entering through the US-East/West edge nodes.
* **Radar 04 - European Sovereign:** Ensures full GDPR and European data protection compliance by fencing data within EU borders.
* **Radar 05 - Financial Stream:** Captures real-time connection handshakes with payment gateways and checks transaction transit health.

### 📦 Bundle 2: Advanced Performance & Observability (Included in Pro, Enterprise Plans)
* **Radar 06 - Asia Pacific Edge:** Tracks latency and connection consistency for users routing from Tokyo, Singapore, and Sydney endpoints.
* **Radar 07 - API Gateway:** Parses incoming JSON/REST payloads to intercept malformed code injections and malicious bot queries.
* **Radar 08 - Security Shield:** Executes behavior-based pattern mapping to isolate volumetric DDoS footprints before they reach servers.
* **Radar 09 - Data Pipeline:** Measures the ingestion rate and data packet throughput traveling into the central Cloudflare D1 storage.
* **Radar 10 - Edge Optimizer:** Automatically compresses and caches safe public web assets on the edge to maintain optimal load speeds.
* **Radar 11 - Traffic Balancer:** Dynamically redirects traffic routing weight during server load spikes to prevent server crashes.
* **Radar 12 - Revenue Tracker:** Audits live platform API usage monetization logs and detects unpaid billing traffic consumption.

### 📦 Bundle 3: Autonomous Command & Orchestration (Included in Enterprise Plan Only)
* **Radar 13 - Multi-Tenant Grid:** Isolates client accounts globally, ensuring zero cross-talk or leaking of private database schemas.
* **Radar 14 - Autonomous Node:** Employs localized automated self-healing scripts to restart degraded micro-services without human intervention.
* **Radar 15 - Compliance Audit:** Continuously generates cryptographic proofs of platform operations for legal and security audits.
* **Radar 16 - Threat Detector:** An AI-driven deep packet inspection core that assigns the precise `bot_behavior_score` to requests.
* **Radar 17 - Latency Monitor:** Tracks platform-wide microsecond delays, flagging any geographic region experiencing connection decay.
* **Radar 18 - Master Conductor:** The absolute central control eye that synchronizes all other 17 radars and signs off on the `D1 Written Success` logs.
---

---

## 8. Multi-Modal Media Engine & Sovereign Health Integration

### A. Technical Telemetry Data Expansion (Pipelines)
The Front-End UI must integrate dynamic listeners for two new critical multi-modal endpoints fetched from the D1 `media_assets` table:
1. **Voice Integration (`/api/voice`):** Delivers JSON containing `audioUrl` (MP3) and `engine` metadata ("DIVA Voice Toolbox").
2. **Video Integration (`/api/video`):** Delivers JSON containing `videoUrl` (MP4) and `prompt` analytics ("DIVA Video Engine").
3. **Core Sovereign Health (`/api/core/health`):** Returns platform infrastructure metrics including `activeEnginesCount` and `activeLayersCount`.

### B. Product Catalog Descriptions & UI Features (For Customer Dashboard)
When rendering the Multi-Modal suite, the AI generator must display the following product descriptions and pricing locks to the user:

#### 🎙️ Product 1: DIVA Voice Toolbox (AI Text-to-Speech Engine)
* **Description:** Enterprise-grade neural speech synthesis that transforms complex multilingual text into human-like audio payloads instantly.
* **Core Features for UI:** 
  * Interactive HTML5 `<audio>` player components with instant streaming capabilities.
  * Character counter widget to track usage volume limits against billing tiers.
  * Language selector drop-down customized for high-fidelity Arabic (ar-EG) and global phonetics.

#### 🎬 Product 2: DIVA Video Engine (Generative Video Framework)
* **Description:** Advanced multi-threaded video generation infrastructure designed to synthesize real-time user prompts into secure dynamic MP4 video assets.
* **Core Features for UI:**
  * High-definition `<video>` rendering cards with built-in secure download restrictions.
  * Dynamic prompt optimization history pane showing previously executed generation logs.
  * Strict access padlock: This product is automatically hidden or locked for users unless they hold a valid `Sovereign Enterprise Plan`.

#### 🧬 Product 3: Core Sovereign Health Matrix
* **Description:** Centralized infrastructure telemetry panel visualizing the active muscle and node clusters scaling across the global network.
* **Core Features for UI:**
  * Real-time counter components binding directly to `activeEnginesCount` and `activeLayersCount`.
  * Visual status node graph showing 100% core uptime compliance across the global arbitrage shield.

