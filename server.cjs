// server.cjs - خادم الماستر لمنصة DIVA
import http from 'http';
import { DivaDynamicBalancer } from './DIVA/balancer_core.js';

const balancer = new DivaDynamicBalancer();
const PORT = process.env.PORT || 3000;

const server = http.createServer(
  async (req, res) => {
    try {
      console.log(
        '[DIVA Reliability Audit] Running Factory Read'
      );
      await balancer.balanceIndustrialTraffic();

      res.writeHead(200, {
        'Content-Type': 'application/json'
      });
      res.end(
        JSON.stringify({
          status: 'ONLINE_PERFECT',
          engine: 'DIVA Sovereign Core',
          motorsActive: 30,
          timestamp: new Date().toISOString()
        })
      );
    } catch (e) {
      res.writeHead(500, {
        'Content-Type': 'application/json'
      });
      res.end(
        JSON.stringify({
          status: 'ERROR',
          message: e.message
        })
      );
    }
  }
);

server.listen(PORT, async () => {
  console.log(
    `[DIVA-UNIFIED-SERVER] Active on port ${PORT}`
  );
  try {
    console.log(
      '[DIVA Reliability Audit] Starting Test...'
    );
    await balancer.balanceIndustrialTraffic();
    console.log(
      '[DIVA Reliability Audit] Status: ONLINE'
    );
  } catch (err) {
    console.log(
      'Reliability Test Failed:',
      err.message
    );
  }
});
