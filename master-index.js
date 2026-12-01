/**
 * DIVA Sovereign Platform - Master Index (All 18 Radars)
 * Path: DIVA/master-index.js
 */

import { auditFintechRadar } from './radar-01-fintech.js';
import { auditQuantumRadar } from './radar-02-quantum.js';
import { auditSupplyChainRadar } from './radar-03-supply-chain.js';
import { auditDeepfakeRadar } from './radar-04-deepfake.js';
import { auditSwarmRadar } from './radar-05-swarm.js';
import { auditZerodayRadar } from './radar-06-zeroday.js';
import { auditBiometricRadar } from './radar-07-biometric.js';
import { auditThreatRadar } from './radar-08-threat.js';
import { auditAutonomousRadar } from './radar-09-autonomous.js';
import { auditCognitiveRadar } from './radar-10-cognitive.js';
import { auditSyntheticRadar } from './radar-11-synthetic.js';
import { auditPredictiveRadar } from './radar-12-predictive.js';
import { auditNeuralRadar } from './radar-13-neural.js';
import { auditSovereigntyRadar } from './radar-14-sovereignty.js';
import { auditEdgeRadar } from './radar-15-edge.js';
import { auditMeshRadar } from './radar-16-mesh.js';
import { auditBiosyncRadar } from './radar-17-biosync.js';
import { auditOmegaRadar } from './radar-18-omega.js';


    export async function runAllRadars() {
    console.log('[DIVA Master Index] Initializing 18 Sovereign Radars Audit...');
    
    const results = await Promise.all([
        auditFintechRadar(),
        auditQuantumRadar(),
        auditSupplyChainRadar(),
        auditDeepfakeRadar(),
        auditSwarmRadar(),
        auditZerodayRadar(),
        auditBiometricRadar(),
        auditThreatRadar(),
        auditAutonomousRadar(),
        auditCognitiveRadar(),
        auditSyntheticRadar(),
        auditPredictiveRadar(),
        auditNeuralRadar(),
        auditSovereigntyRadar(),
        auditEdgeRadar(),
        auditMeshRadar(),
        auditBiosyncRadar(),
        auditOmegaRadar()
    ]);

    console.log('[DIVA Master Index] All 18 Radars Audit Completed Successfully.');
    return results;
}

    
// تنفيذ مباشر عند التشغيل
runAllRadars();
