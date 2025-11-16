import express from "express";
import path from "path";
import { fileURLToPath } from "url";
import fs from "fs";

const router = express.Router();

// ✅ تعريف __dirname لـ ES Modules
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// استخدم import مباشر
import googleSheetsService from '../services/googleSheetsService.js';

// إضافة طلب إلى Google Sheets
router.post('/add-order', async (req, res) => {
  try {
    console.log('📨 Received request to add order to Google Sheets');
    const { orderData } = req.body;
    
    console.log('📦 Order data:', orderData);

    if (!orderData) {
      return res.status(400).json({ 
        success: false, 
        message: 'Order data is required' 
      });
    }

    const result = await googleSheetsService.addOrderToSheet(orderData);
    
    if (result.success) {
      res.json({ 
        success: true, 
        message: 'تم إضافة الطلب إلى Google Sheets' 
      });
    } else {
      console.error('❌ Sheets service error:', result.error);
      res.status(500).json({ 
        success: false, 
        message: result.error || 'فشل في إضافة الطلب إلى Google Sheets' 
      });
    }
  } catch (error) {
    console.error('❌ Route error:', error);
    res.status(500).json({ 
      success: false, 
      message: error.message || 'Internal server error' 
    });
  }
});

// إضافة عدة طلبات مرة واحدة
router.post('/add-multiple-orders', async (req, res) => {
  try {
    console.log('📨 Received request to add multiple orders to Google Sheets');
    const { ordersData } = req.body;
    
    console.log(`📦 ${ordersData?.length || 0} orders received`);

    if (!ordersData || !Array.isArray(ordersData)) {
      return res.status(400).json({ 
        success: false, 
        message: 'Orders data array is required' 
      });
    }

    const result = await googleSheetsService.addMultipleOrdersToSheet(ordersData);
    
    if (result.success) {
      res.json({ 
        success: true, 
        message: `تم إضافة ${ordersData.length} طلب إلى Google Sheets` 
      });
    } else {
      console.error('❌ Sheets service error:', result.error);
      res.status(500).json({ 
        success: false, 
        message: result.error || 'فشل في إضافة الطلبات إلى Google Sheets' 
      });
    }
  } catch (error) {
    console.error('❌ Route error:', error);
    res.status(500).json({ 
      success: false, 
      message: error.message || 'Internal server error' 
    });
  }
});

// ✅ إضافة route للتحقق من الاتصال
router.get('/test-connection', async (req, res) => {
  try {
    console.log('🧪 Testing Google Sheets connection...');
    
    // محاولة تهيئة الخدمة
    await googleSheetsService.init();
    
    res.json({ 
      success: true, 
      message: 'Google Sheets connection is working' 
    });
  } catch (error) {
    console.error('❌ Connection test failed:', error);
    res.status(500).json({ 
      success: false, 
      message: `Connection failed: ${error.message}` 
    });
  }
});

// ✅ إضافة route للتشخيص (مصحح)
router.get('/debug', async (req, res) => {
  try {
    console.log('🔧 Debugging Google Sheets setup...');
    
    const debugInfo = {
      sheetId: process.env.GOOGLE_SHEET_ID,
      sheetIdValid: process.env.GOOGLE_SHEET_ID && process.env.GOOGLE_SHEET_ID !== 'your_actual_sheet_id_here',
      credentialsPath: path.join(__dirname, '../credentials/service-account-key.json'),
      nodeEnv: process.env.NODE_ENV,
      currentDir: __dirname
    };

    console.log('🔧 Debug info:', debugInfo);

    // التحقق من ملف credentials
    debugInfo.credentialsExist = fs.existsSync(debugInfo.credentialsPath);
    
    if (debugInfo.credentialsExist) {
      try {
        const keyFile = JSON.parse(fs.readFileSync(debugInfo.credentialsPath, 'utf8'));
        debugInfo.serviceAccountEmail = keyFile.client_email;
        debugInfo.keyFileValid = !!(keyFile.private_key && keyFile.client_email);
      } catch (fileError) {
        debugInfo.keyFileError = fileError.message;
      }
    }

    res.json({ 
      success: true, 
      message: 'Debug information',
      debugInfo 
    });
  } catch (error) {
    console.error('❌ Debug error:', error);
    res.status(500).json({ 
      success: false, 
      message: `Debug failed: ${error.message}`,
      error: error.message 
    });
  }
});

// ✅ إضافة route لاختبار بسيط
router.post('/test-add', async (req, res) => {
  try {
    console.log('🧪 Testing simple order addition...');
    
    const testOrder = {
      date: new Date().toLocaleDateString('ar-EG'),
      time: new Date().toLocaleTimeString('ar-EG'),
      orderId: 'TEST-' + Date.now(),
      productName: 'منتج تجريبي',
      quantity: 1,
      price: 10.00,
      category: 'اختبار',
      total: 10.00,
      status: 'مكتمل'
    };

    console.log('📦 Test order:', testOrder);

    const result = await googleSheetsService.addOrderToSheet(testOrder);
    
    if (result.success) {
      res.json({ 
        success: true, 
        message: 'تم إضافة الطلب التجريبي بنجاح',
        testOrder 
      });
    } else {
      res.status(500).json({ 
        success: false, 
        message: result.error,
        details: result.details,
        testOrder 
      });
    }
  } catch (error) {
    console.error('❌ Test error:', error);
    res.status(500).json({ 
      success: false, 
      message: `Test failed: ${error.message}`,
      error: error.message 
    });
  }
});

export default router;