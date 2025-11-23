// Test parsing functions from our implementation
const sampleWordText = require('./sample-word-text');
const samplePDFText = require('./sample-pdf-text');

// Simulate the parseInstructionsFromText function from our implementation
function parseInstructionsFromText(text) {
  const instructions = [];
  
  // Split by common separators
  const sections = text.split(/---|\n\s*\n\s*\n/);
  
  sections.forEach(section => {
    const trimmedSection = section.trim();
    if (!trimmedSection) return;
    
    const instruction = {
      title: '',
      description: '',
      category: '',
      priority: 'Orta',
      dueDate: '',
      assignee: '',
      status: 'Taslak',
      tags: [],
      notes: ''
    };
    
    // Extract title
    const titleMatch = trimmedSection.match(/başlık:\s*(.+)/i);
    if (titleMatch) instruction.title = titleMatch[1].trim();
    
    // Extract description
    const descMatch = trimmedSection.match(/açıklama:\s*(.+)/i);
    if (descMatch) instruction.description = descMatch[1].trim();
    
    // Extract category
    const catMatch = trimmedSection.match(/kategori:\s*(.+)/i);
    if (catMatch) instruction.category = catMatch[1].trim();
    
    // Extract priority
    const priMatch = trimmedSection.match(/öncelik:\s*(.+)/i);
    if (priMatch) instruction.priority = priMatch[1].trim();
    
    // Extract due date
    const dateMatch = trimmedSection.match(/son tarih:\s*(.+)/i);
    if (dateMatch) instruction.dueDate = dateMatch[1].trim();
    
    // Extract assignee
    const assignMatch = trimmedSection.match(/sorumlu:\s*(.+)/i);
    if (assignMatch) instruction.assignee = assignMatch[1].trim();
    
    // Extract status
    const statusMatch = trimmedSection.match(/durum:\s*(.+)/i);
    if (statusMatch) instruction.status = statusMatch[1].trim();
    
    // Extract tags
    const tagsMatch = trimmedSection.match(/etiketler:\s*(.+)/i);
    if (tagsMatch) {
      instruction.tags = tagsMatch[1].split(',').map(tag => tag.trim());
    }
    
    // Extract notes
    const notesMatch = trimmedSection.match(/notlar:\s*(.+)/i);
    if (notesMatch) instruction.notes = notesMatch[1].trim();
    
    // Only add if we found at least a title
    if (instruction.title) {
      instructions.push(instruction);
    }
  });
  
  return instructions;
}

console.log('=== TESTING WORD DOCUMENT PARSING ===\n');
const wordInstructions = parseInstructionsFromText(sampleWordText);
console.log('Parsed Word instructions:', wordInstructions.length);
wordInstructions.forEach((inst, index) => {
  console.log(`\nInstruction ${index + 1}:`);
  console.log(`Title: ${inst.title}`);
  console.log(`Description: ${inst.description}`);
  console.log(`Category: ${inst.category}`);
  console.log(`Priority: ${inst.priority}`);
  console.log(`Due Date: ${inst.dueDate}`);
  console.log(`Assignee: ${inst.assignee}`);
  console.log(`Status: ${inst.status}`);
  console.log(`Tags: ${inst.tags.join(', ')}`);
  console.log(`Notes: ${inst.notes}`);
});

console.log('\n=== TESTING PDF DOCUMENT PARSING ===\n');
const pdfInstructions = parseInstructionsFromText(samplePDFText);
console.log('Parsed PDF instructions:', pdfInstructions.length);
pdfInstructions.forEach((inst, index) => {
  console.log(`\nInstruction ${index + 1}:`);
  console.log(`Title: ${inst.title}`);
  console.log(`Description: ${inst.description}`);
  console.log(`Category: ${inst.category}`);
  console.log(`Priority: ${inst.priority}`);
  console.log(`Due Date: ${inst.dueDate}`);
  console.log(`Assignee: ${inst.assignee}`);
  console.log(`Status: ${inst.status}`);
  console.log(`Tags: ${inst.tags.join(', ')}`);
  console.log(`Notes: ${inst.notes}`);
});

console.log('\n=== VALIDATION TEST ===\n');
// Test validation
function validateInstruction(instruction) {
  const errors = [];
  
  if (!instruction.title || instruction.title.length < 3) {
    errors.push('Başlık en az 3 karakter olmalıdır');
  }
  
  if (!instruction.description || instruction.description.length < 10) {
    errors.push('Açıklama en az 10 karakter olmalıdır');
  }
  
  if (!instruction.category) {
    errors.push('Kategori zorunludur');
  }
  
  const validPriorities = ['Düşük', 'Orta', 'Yüksek'];
  if (!validPriorities.includes(instruction.priority)) {
    errors.push('Geçersiz öncelik değeri');
  }
  
  const validStatuses = ['Taslak', 'Aktif', 'Tamamlandı', 'İptal'];
  if (!validStatuses.includes(instruction.status)) {
    errors.push('Geçersiz durum değeri');
  }
  
  return errors;
}

if (wordInstructions.length > 0) {
  const validationResult = validateInstruction(wordInstructions[0]);
  console.log('First Word instruction validation:', validationResult.length === 0 ? '✓ Valid' : '✗ Invalid');
  if (validationResult.length > 0) {
    console.log('Errors:', validationResult);
  }
}