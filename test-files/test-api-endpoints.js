// Test API endpoints with proper FormData
const FormData = require('form-data');
const fs = require('fs');
const axios = require('axios');

// Create a simple text file for testing
const testContent = `Başlık: Test Talimat
Açıklama: Bu bir test talimatıdır
Kategori: Test
Öncelik: Orta
Son Tarih: 2024-12-31
Sorumlu: Test Kullanıcı
Durum: Taslak
Etiketler: test, örnek
Notlar: Bu bir test dosyasıdır`;

fs.writeFileSync('/Users/ibrahimarslan/Desktop/onlinetalimatlar/test-files/test-document.txt', testContent);

async function testAPIEndpoints() {
  console.log('=== TESTING API ENDPOINTS ===\n');
  
  try {
    // Test with text file (simulating Word/PDF content)
    const formData = new FormData();
    formData.append('file', fs.createReadStream('/Users/ibrahimarslan/Desktop/onlinetalimatlar/test-files/test-document.txt'));
    
    console.log('Testing Word extraction API...');
    const wordResponse = await axios.post('http://localhost:3000/api/extract/word', formData, {
      headers: formData.getHeaders()
    });
    
    console.log('Word API Response:', wordResponse.data);
    
    console.log('\nTesting PDF extraction API...');
    const pdfResponse = await axios.post('http://localhost:3000/api/extract/pdf', formData, {
      headers: formData.getHeaders()
    });
    
    console.log('PDF API Response:', pdfResponse.data);
    
  } catch (error) {
    console.error('API Test Error:', error.response?.data || error.message);
  }
}

// Check if axios is available
if (typeof axios === 'undefined') {
  console.log('Axios not available, installing...');
  // Simple test without axios
  console.log('Test file created at: /Users/ibrahimarslan/Desktop/onlinetalimatlar/test-files/test-document.txt');
  console.log('File content:');
  console.log(testContent);
} else {
  testAPIEndpoints();
}