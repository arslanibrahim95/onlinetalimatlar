import axios from 'axios';
import FormData from 'form-data';
import fs from 'fs';
import path from 'path';

const API_BASE = 'http://localhost:3001/api';

async function testUploadFlow() {
  console.log('🧪 Testing upload API endpoints...');
  
  try {
    // Test login first
    console.log('🔑 Testing authentication...');
    const loginResponse = await axios.post(`${API_BASE}/auth/login`, {
      email: 'demo@example.com',
      password: 'demo123'
    });
    
    if (loginResponse.data.user) {
      console.log('✅ Login successful');
    } else {
      console.log('❌ Login failed:', loginResponse.data.message);
    }
    
    // Test file upload
    console.log('📁 Testing file upload...');
    const formData = new FormData();
    
    // Add PDF file
    const pdfPath = path.join('./test-files', 'test-instruction.pdf');
    if (fs.existsSync(pdfPath)) {
      formData.append('files', fs.createReadStream(pdfPath), 'test-instruction.pdf');
    }
    
    // Add Word file
    const wordPath = path.join('./test-files', 'test-instruction.docx');
    if (fs.existsSync(wordPath)) {
      formData.append('files', fs.createReadStream(wordPath), 'test-instruction.docx');
    }
    
    // Get session from response cookies
    const sessionCookie = loginResponse.headers['set-cookie']?.find(cookie => 
      cookie.startsWith('session=')
    );
    
    const uploadResponse = await axios.post(`${API_BASE}/instructions/import/upload`, formData, {
      headers: {
        ...formData.getHeaders(),
        'Cookie': sessionCookie || ''
      }
    });
    
    if (uploadResponse.data.batchId) {
      console.log('✅ Upload successful');
      console.log('📊 Batch ID:', uploadResponse.data.batchId);
      console.log('📋 Items count:', uploadResponse.data.items?.length || 0);
      
      // Test departments loading
      console.log('🏢 Testing departments loading...');
      const departmentsResponse = await axios.get(`${API_BASE}/departments`, {
        headers: {
          'Cookie': sessionCookie || ''
        }
      });
      
      if (departmentsResponse.data) {
        console.log('✅ Departments loaded:', departmentsResponse.data.length);
      }
      
      // Test confirm endpoint
      console.log('✅ Testing confirm endpoint...');
      const batchId = uploadResponse.data.batchId;
      const confirmData = {
        items: uploadResponse.data.items.map(item => ({
          id: item.id,
          title: item.title || 'Test Title',
          code: item.code || 'TEST-001',
          departmentIds: departmentsResponse.data.slice(0, 2).map(d => d.id)
        }))
      };
      
      const confirmResponse = await axios.post(
        `${API_BASE}/instructions/import/${batchId}/confirm`,
        confirmData,
        {
          headers: {
            'Cookie': sessionCookie || ''
          }
        }
      );
      
      if (confirmResponse.data) {
        console.log('✅ Confirm successful');
        console.log('🎯 Created instructions:', confirmResponse.data.length || 0);
      } else {
        console.log('❌ Confirm failed:', confirmResponse.data);
      }
      
    } else {
      console.log('❌ Upload failed:', uploadResponse.data.message);
    }
    
  } catch (error) {
    console.error('❌ API test failed:', error.message);
    if (error.response) {
      console.error('Response data:', error.response.data);
      console.error('Response status:', error.response.status);
    }
  }
}

// Run the test
testUploadFlow();