import { PDFDocument, rgb } from 'pdf-lib';
import { Document, Packer, Paragraph, TextRun } from 'docx';
import fs from 'fs';
import path from 'path';

// Test the complete upload flow end-to-end
async function createTestFiles() {
  console.log('🧪 Creating test files for upload...');
  
  // Create test directory
  const testDir = './test-files';
  if (!fs.existsSync(testDir)) {
    fs.mkdirSync(testDir);
  }

  // Create PDF file
  const pdfDoc = await PDFDocument.create();
  const page = pdfDoc.addPage([600, 400]);
  
  page.drawText('Test Instruction Document', {
    x: 50,
    y: 350,
    size: 20,
    color: rgb(0, 0, 0),
  });
  
  page.drawText('This is a test instruction for forklift operation safety.', {
    x: 50,
    y: 300,
    size: 12,
    color: rgb(0, 0, 0),
  });
  
  page.drawText('Safety Rules:', {
    x: 50,
    y: 250,
    size: 14,
    color: rgb(0, 0, 0),
  });
  
  page.drawText('1. Always wear safety helmet', {
    x: 50,
    y: 230,
    size: 12,
    color: rgb(0, 0, 0),
  });
  
  page.drawText('2. Check forklift before operation', {
    x: 50,
    y: 210,
    size: 12,
    color: rgb(0, 0, 0),
  });
  
  const pdfBytes = await pdfDoc.save();
  fs.writeFileSync(path.join(testDir, 'test-instruction.pdf'), pdfBytes);
  console.log('✅ PDF test file created');

  // Create Word file
  const doc = new Document({
    sections: [{
      properties: {},
      children: [
        new Paragraph({
          children: [
            new TextRun({
              text: 'Test Instruction Document',
              bold: true,
              size: 24,
            }),
          ],
        }),
        new Paragraph({
          children: [
            new TextRun({
              text: 'This is a test instruction for personal protective equipment usage.',
              size: 12,
            }),
          ],
        }),
        new Paragraph({
          children: [
            new TextRun({
              text: 'PPE Requirements:',
              bold: true,
              size: 14,
            }),
          ],
        }),
        new Paragraph({
          children: [
            new TextRun({
              text: '1. Safety glasses must be worn at all times',
              size: 12,
            }),
          ],
        }),
        new Paragraph({
          children: [
            new TextRun({
              text: '2. Steel-toed boots are required in work areas',
              size: 12,
            }),
          ],
        }),
      ],
    }],
  });

  const wordBuffer = await Packer.toBuffer(doc);
  fs.writeFileSync(path.join(testDir, 'test-instruction.docx'), wordBuffer);
  console.log('✅ Word test file created');

  console.log('🎉 Test files created successfully!');
  console.log('📁 Files location:', path.resolve(testDir));
}

// Instructions for manual testing
function printTestInstructions() {
  console.log('\n🧪 Manual Testing Instructions:');
  console.log('1. Navigate to: http://localhost:3000/dashboard/instructions/import');
  console.log('2. Login with: demo@example.com / demo123');
  console.log('3. Upload the test files from:', path.resolve('./test-files'));
  console.log('4. Verify the upload process completes without errors');
  console.log('5. Check that batch ID and titles are properly populated');
  console.log('6. Select departments and confirm the upload');
  console.log('7. Verify instructions appear in the dashboard');
}

// Run the test
async function main() {
  try {
    await createTestFiles();
    printTestInstructions();
  } catch (error) {
    console.error('❌ Error creating test files:', error);
    process.exit(1);
  }
}

main();