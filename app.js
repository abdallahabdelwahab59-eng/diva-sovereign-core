const express = require('express');
const cors = require('cors');
const { LayersMaestro } = require('./src/layers/index');
const ZLogger = require('./src/ZLogger');

const app = express();
const PORT = process.env.PORT || 3000;

// إعدادات الوسيط العام والأمان
app.use(cors());
app.use(express.json());

// نقطة النهاية العامة الماستر لتشغيل أي طبقة برمجية أو محرك في منصة DIVA
app.post('/api/v1/execute-layer', async (req, res) => {
    const { layerName, payload } = req.body;
    
    if (!layerName) {
        return res.status(400).json({ status: 'ERROR', message: 'layerName is required' });
    }

    ZLogger.log('INFO', `Executing master layer: ${layerName}`);
    
    try {
        const result = await LayersMaestro.executeLayer(layerName, payload);
        return res.status(200).json({ status: 'SUCCESS', data: result });
    } catch (error) {
        ZLogger.log('ERROR', `Failed to execute layer ${layerName}: ${error.message}`);
        return res.status(500).json({ status: 'ERROR', message: error.message });
    }
});

// نقطة فحص الحالة والنبض الماستر للمنصة
app.get('/health', (req, res) => {
    res.status(200).json({ 
        status: 'ACTIVE', 
        platform: 'DIVA Multi-Tenant SaaS Platform - Master Controller', 
        timestamp: new Date().toISOString() 
    });
});

// تشغيل السيرفر الماستر
app.listen(PORT, () => {
    ZLogger.log('INFO', `🚀 DIVA Master Platform server is running and listening on port ${PORT}`);
    console.log(`🚀 DIVA Master Platform server is running on port ${PORT}`);
});

