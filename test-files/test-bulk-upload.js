// Test script for bulk upload functionality
const sampleExcelData = require('./sample-excel-data');
const sampleWordText = require('./sample-word-text');
const samplePDFText = require('./sample-pdf-text');

console.log('=== BULK UPLOAD TEST DATA ===\n');

console.log('1. EXCEL DATA TEST:');
console.log('Sample Excel rows:', sampleExcelData.length);
console.log('First row data:', JSON.stringify(sampleExcelData[0], null, 2));
console.log('Headers found:', Object.keys(sampleExcelData[0]));
console.log('');

console.log('2. WORD DOCUMENT TEST:');
console.log('Word text length:', sampleWordText.length, 'characters');
console.log('Contains instructions:', sampleWordText.includes('Talimat') || sampleWordText.includes('talimat'));
console.log('First 200 chars:', sampleWordText.substring(0, 200));
console.log('');

console.log('3. PDF DOCUMENT TEST:');
console.log('PDF text length:', samplePDFText.length, 'characters');
console.log('Contains instructions:', samplePDFText.includes('Talimat') || samplePDFText.includes('talimat'));
console.log('First 200 chars:', samplePDFText.substring(0, 200));
console.log('');

// Test field mapping patterns
console.log('4. FIELD MAPPING TEST:');
const fieldPatterns = {
  title: /başlık|title|konu|subject/i,
  description: /açıklama|description|detay|detail/i,
  category: /kategori|category|alan|field/i,
  priority: /öncelik|priority|önem|importance/i,
  dueDate: /son tarih|due date|bitiş|deadline/i,
  assignee: /sorumlu|assignee|sahip|owner/i,
  status: /durum|status|statü|state/i,
  tags: /etiketler|tags|tag|etiket/i,
  notes: /notlar|notes|not|note/i
};

Object.keys(fieldPatterns).forEach(field => {
  const hasMatch = fieldPatterns[field].test(sampleWordText) || fieldPatterns[field].test(samplePDFText);
  console.log(`${field}: ${hasMatch ? '✓' : '✗'}`);
});

console.log('\n=== TEST COMPLETED ===');