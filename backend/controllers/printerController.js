import fs from "fs";
import { exec } from "child_process";
import util from "util";

// تحويل exec إلى Promise-based للتعامل معه بشكل أفضل
const execPromise = util.promisify(exec);

// Print to thermal printer
export const printToPrinter = async (req, res) => {
  try {
    const { text, printer = "IlyassPrinter" } = req.body;
    
    if (!text) {
      return res.status(400).json({ 
        success: false, 
        message: "النص المطلوب طباعته غير موجود" 
      });
    }

    console.log('استلام أمر طباعة للطابعة:', printer);
    console.log('النص المراد طباعته:', text.substring(0, 100) + '...');
    
    // إنشاء ملف مؤقت للنص
    const tempFile = '/tmp/print_temp.txt';
    
    try {
      // حفظ النص في الملف المؤقت
      fs.writeFileSync(tempFile, text, 'utf8');
      
      // محاولة الطباعة مع iconv أولاً
      try {
        const { stdout, stderr } = await execPromise(`iconv -f UTF-8 -t CP864 ${tempFile} | lp -d ${printer}`);
        console.log('تمت الطباعة بنجاح:', stdout);
        
        // تنظيف الملف المؤقت
        try {
          fs.unlinkSync(tempFile);
        } catch (e) {
          console.warn('لم يتم حذف الملف المؤقت:', e.message);
        }
        
        return res.json({ 
          success: true, 
          message: 'تمت الطباعة بنجاح',
          output: stdout 
        });
      } catch (iconvError) {
        console.warn('فشلت الطباعة باستخدام iconv، جرب الطريقة البديلة:', iconvError);
        
        // المحاولة بطريقة بديلة بدون iconv
        try {
          const { stdout, stderr } = await execPromise(`lp -d ${printer} ${tempFile}`);
          console.log('تمت الطباعة بنجاح بالطريقة البديلة:', stdout);
          
          // تنظيف الملف المؤقت
          try {
            fs.unlinkSync(tempFile);
          } catch (e) {
            console.warn('لم يتم حذف الملف المؤقت:', e.message);
          }
          
          return res.json({ 
            success: true, 
            message: 'تمت الطباعة بنجاح بالطريقة البديلة',
            output: stdout 
          });
        } catch (fallbackError) {
          throw new Error(`فشلت كل محاولات الطباعة: ${iconvError.message}, ${fallbackError.message}`);
        }
      }
    } catch (fileError) {
      console.error('خطأ في إنشاء الملف المؤقت:', fileError);
      return res.status(500).json({ 
        success: false, 
        message: 'فشل في معالجة طلب الطباعة'
      });
    }
  } catch (error) {
    console.error('خطأ في معالجة الطلب:', error);
    res.status(500).json({ 
      success: false, 
      message: 'فشل في معالجة طلب الطباعة',
      error: error.message 
    });
  }
};

// Check printer status
export const checkPrinterStatus = async (req, res) => {
  try {
    const { stdout, stderr } = await execPromise('lpstat -p');
    console.log('حالة الطابعة:', stdout);
    
    // التحقق إذا كانت الطابعة متاحة
    if (stdout.includes('is idle') || stdout.includes('enabled')) {
      return res.json({ connected: true, status: stdout });
    } else {
      return res.json({ connected: false, status: stdout });
    }
  } catch (error) {
    console.log('الطابعة غير متصلة:', error);
    return res.json({ 
      connected: false, 
      error: error.message,
      stderr: error.stderr 
    });
  }
};

// Get available printers
export const getAvailablePrinters = async (req, res) => {
  try {
    const { stdout, stderr } = await execPromise('lpstat -a');
    
    const printers = stdout.split('\n')
      .filter(line => line.trim())
      .map(line => line.split(' ')[0]);
    
    res.json({ printers });
  } catch (error) {
    console.error('خطأ في جلب الطابعات:', error);
    res.status(500).json({ 
      error: 'فشل في جلب قائمة الطابعات',
      details: error.stderr 
    });
  }
};

// Fallback print method
export const printSimple = async (req, res) => {
  try {
    const { text, printer = "IlyassPrinter" } = req.body;
    
    console.log('استلام أمر طباعة بسيط للطابعة:', printer);
    
    // إنشاء ملف مؤقت
    const tempFile = '/tmp/print_simple.txt';
    fs.writeFileSync(tempFile, text, 'utf8');
    
    try {
      const { stdout, stderr } = await execPromise(`lp -d ${printer} ${tempFile}`);
      console.log('تمت الطباعة البسيطة بنجاح:', stdout);
      
      // تنظيف الملف المؤقت
      try {
        fs.unlinkSync(tempFile);
      } catch (e) {
        console.warn('لم يتم حذف الملف المؤقت:', e.message);
      }
      
      res.json({ 
        success: true, 
        message: 'تمت الطباعة بنجاح'
      });
    } catch (error) {
      console.error('خطأ في الطباعة البسيطة:', error);
      res.status(500).json({ 
        success: false, 
        message: `فشل في الطباعة: ${error.message}`,
        details: error.stderr
      });
    }
  } catch (error) {
    console.error('خطأ في معالجة الطلب البسيط:', error);
    res.status(500).json({ 
      success: false, 
      message: 'فشل في معالجة طلب الطباعة'
    });
  }
};

// Test printer connection
export const testPrinter = async (req, res) => {
  try {
    const { printer = "IlyassPrinter" } = req.body;
    
    // طباعة نص اختباري
    const testText = "اختبار اتصال الطابعة\nTest printer connection\n";
    const tempFile = '/tmp/test_print.txt';
    fs.writeFileSync(tempFile, testText, 'utf8');
    
    try {
      const { stdout, stderr } = await execPromise(`lp -d ${printer} ${tempFile}`);
      
      // تنظيف الملف المؤقت
      try {
        fs.unlinkSync(tempFile);
      } catch (e) {
        console.warn('لم يتم حذف الملف المؤقت:', e.message);
      }
      
      res.json({ 
        success: true, 
        message: 'تم اختبار الطابعة بنجاح',
        output: stdout 
      });
    } catch (error) {
      // تنظيف الملف المؤقت في حالة الخطأ
      try {
        fs.unlinkSync(tempFile);
      } catch (e) {
        console.warn('لم يتم حذف الملف المؤقت:', e.message);
      }
      
      throw error;
    }
  } catch (error) {
    console.error('خطأ في اختبار الطابعة:', error);
    res.status(500).json({ 
      success: false, 
      message: 'فشل في اختبار الطابعة',
      error: error.message,
      details: error.stderr 
    });
  }
};