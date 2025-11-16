import { google } from 'googleapis';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

class GoogleSheetsService {
  constructor() {
    this.auth = null;
    this.sheets = null;
    this.spreadsheetId = process.env.GOOGLE_SHEET_ID;
    this.initialized = false;
  }

  async init() {
    try {
      if (this.initialized) {
        return true;
      }

      console.log('🔄 Initializing Google Sheets service...');
      
      // Validate environment variables
      if (!this.spreadsheetId) {
        throw new Error('❌ GOOGLE_SHEET_ID is not set in environment variables');
      }

      if (this.spreadsheetId === 'your_actual_sheet_id_here') {
        throw new Error('❌ Please replace "your_actual_sheet_id_here" with your actual Google Sheet ID');
      }

      // Validate credentials file
      const keyFilePath = path.join(__dirname, '../credentials/service-account-key.json');
      console.log('🔑 Key file path:', keyFilePath);
      
      if (!fs.existsSync(keyFilePath)) {
        throw new Error(`❌ Service account key file not found at: ${keyFilePath}`);
      }

      // Read and validate key file
      const keyFileContent = fs.readFileSync(keyFilePath, 'utf8');
      console.log('📄 Key file exists, content length:', keyFileContent.length);
      
      let keyFile;
      try {
        keyFile = JSON.parse(keyFileContent);
      } catch (parseError) {
        throw new Error(`❌ Failed to parse key file: ${parseError.message}`);
      }

      // Validate required fields
      const requiredFields = ['private_key', 'client_email', 'type', 'project_id'];
      const missingFields = requiredFields.filter(field => !keyFile[field]);
      
      if (missingFields.length > 0) {
        throw new Error(`❌ Missing required fields in key file: ${missingFields.join(', ')}`);
      }

      console.log('✅ Service account email:', keyFile.client_email);
      console.log('✅ Project ID:', keyFile.project_id);

      // Initialize authentication
      try {
        this.auth = new google.auth.JWT({
          email: keyFile.client_email,
          key: keyFile.private_key,
          scopes: ['https://www.googleapis.com/auth/spreadsheets'],
        });

        // Test authentication
        await this.auth.authorize();
        console.log('✅ Google authentication successful');

        this.sheets = google.sheets({ version: 'v4', auth: this.auth });

        // Test connection to the spreadsheet
        console.log('🧪 Testing connection to Google Sheet...');
        const testResponse = await this.sheets.spreadsheets.get({
          spreadsheetId: this.spreadsheetId,
        });

        console.log('✅ Successfully connected to Google Sheet:', testResponse.data.properties.title);
        this.initialized = true;
        return true;

      } catch (authError) {
        console.error('❌ Google authentication failed:', authError.message);
        
        if (authError.message.includes('invalid_grant')) {
          throw new Error('❌ Invalid service account credentials. Please check your key file.');
        }
        throw authError;
      }

    } catch (error) {
      console.error('❌ Google Sheets initialization failed:', error.message);
      
      if (error.message.includes('PERMISSION_DENIED')) {
        const serviceAccountEmail = await this.getServiceAccountEmail();
        console.error('🔑 PERMISSION ISSUE SOLUTIONS:');
        console.error('1. Share your Google Sheet with this email:', serviceAccountEmail);
        console.error('2. Make sure the service account has "Editor" permissions');
        console.error('3. The sheet must be shared with the exact service account email above');
      }
      
      if (error.message.includes('Spreadsheet not found')) {
        console.error('📄 SHEET NOT FOUND:');
        console.error('1. Check that the GOOGLE_SHEET_ID is correct');
        console.error('2. The Sheet ID is found in the URL: https://docs.google.com/spreadsheets/d/YOUR_SHEET_ID/edit');
      }
      
      throw error;
    }
  }

  async addMultipleOrders(ordersData) {
    try {
      if (!this.initialized) {
        await this.init();
      }

      console.log(`📝 Adding ${ordersData.length} orders to Google Sheets...`);

      if (!ordersData || !Array.isArray(ordersData) || ordersData.length === 0) {
        throw new Error('No valid orders data provided');
      }

      // Prepare data for Google Sheets
      const values = ordersData.map(order => [
        order.date || new Date().toLocaleDateString('ar-EG'),
        order.time || new Date().toLocaleTimeString('ar-EG'),
        order.orderId || 'UNKNOWN',
        order.productName || 'منتج غير معروف',
        order.quantity || 1,
        order.price || 0,
        order.category || 'عام',
        order.total || 0,
        order.status || 'مكتمل'
      ]);

      // Add headers if this is the first time
      const headers = ['التاريخ', 'الوقت', 'رقم الطلب', 'اسم المنتج', 'الكمية', 'السعر', 'الفئة', 'المجموع', 'الحالة'];
      
      // First, check if sheet is empty and add headers
      const currentData = await this.sheets.spreadsheets.values.get({
        spreadsheetId: this.spreadsheetId,
        range: 'A1:I1',
      });

      let startRange = 'A1';
      let allValues = values;

      // If no headers exist, add them
      if (!currentData.data.values || currentData.data.values.length === 0) {
        console.log('📋 Adding headers to new sheet...');
        allValues = [headers, ...values];
        startRange = 'A1';
      } else {
        // Append after existing data
        startRange = 'A1';
      }

      const request = {
        spreadsheetId: this.spreadsheetId,
        range: startRange,
        valueInputOption: 'USER_ENTERED',
        insertDataOption: 'INSERT_ROWS',
        resource: {
          values: allValues,
        },
      };

      const response = await this.sheets.spreadsheets.values.append(request);
      
      console.log(`✅ Successfully added ${ordersData.length} orders to Google Sheets`);
      console.log('📊 Updated range:', response.data.updates.updatedRange);
      
      return { 
        success: true, 
        message: `Added ${ordersData.length} orders successfully`,
        data: response.data 
      };

    } catch (error) {
      console.error('❌ Failed to add orders to Google Sheets:', error.message);
      
      let userMessage = error.message;
      
      if (error.message.includes('PERMISSION_DENIED')) {
        const serviceAccountEmail = await this.getServiceAccountEmail();
        userMessage = `Permission denied. Please share the Google Sheet with: ${serviceAccountEmail}`;
      } else if (error.message.includes('UNAUTHENTICATED')) {
        userMessage = 'Authentication failed. Please check service account credentials.';
      } else if (error.message.includes('Spreadsheet not found')) {
        userMessage = 'Google Sheet not found. Please check the GOOGLE_SHEET_ID.';
      }
      
      return { 
        success: false, 
        error: userMessage,
        details: error.message 
      };
    }
  }

  async addOrderToSheet(orderData) {
    try {
      if (!this.initialized) {
        await this.init();
      }

      console.log('📝 Adding single order to sheet...');

      const values = [
        [
          orderData.date || new Date().toLocaleDateString('ar-EG'),
          orderData.time || new Date().toLocaleTimeString('ar-EG'),
          orderData.orderId || 'UNKNOWN',
          orderData.productName || 'منتج غير معروف',
          orderData.quantity || 1,
          orderData.price || 0,
          orderData.category || 'عام',
          orderData.total || 0,
          orderData.status || 'مكتمل'
        ]
      ];

      const request = {
        spreadsheetId: this.spreadsheetId,
        range: 'A1',
        valueInputOption: 'USER_ENTERED',
        insertDataOption: 'INSERT_ROWS',
        resource: { values },
      };

      const response = await this.sheets.spreadsheets.values.append(request);
      console.log('✅ Order added successfully to row:', response.data.updates.updatedRange);
      
      return { success: true, data: response.data };

    } catch (error) {
      console.error('❌ Failed to add order:', error.message);
      
      if (error.message.includes('PERMISSION_DENIED')) {
        const serviceAccountEmail = await this.getServiceAccountEmail();
        return { 
          success: false, 
          error: `Permission denied. Please share the Google Sheet with: ${serviceAccountEmail}` 
        };
      }
      
      return { success: false, error: error.message };
    }
  }

  async getServiceAccountEmail() {
    try {
      const keyFilePath = path.join(__dirname, '../credentials/service-account-key.json');
      const keyFile = JSON.parse(fs.readFileSync(keyFilePath, 'utf8'));
      return keyFile.client_email;
    } catch (error) {
      console.error('❌ Unable to read service account email:', error.message);
      return 'unable-to-read-email@service.account';
    }
  }

  // Health check method
  async healthCheck() {
    try {
      if (!this.initialized) {
        await this.init();
      }

      await this.sheets.spreadsheets.get({
        spreadsheetId: this.spreadsheetId,
      });

      return { success: true, message: 'Google Sheets service is working correctly' };
    } catch (error) {
      return { 
        success: false, 
        error: `Health check failed: ${error.message}` 
      };
    }
  }
}

export default new GoogleSheetsService();