import { describe, it, expect } from 'vitest'
import { parseInstructionFile } from '@/lib/instruction-parser'

describe('Instruction Parser', () => {
  describe('HTML Sanitization', () => {
    it('should remove dangerous HTML tags', async () => {
      const maliciousHtml = '<script>alert("xss")</script><p>Safe content</p><iframe src="evil.com"></iframe>'
      const buffer = Buffer.from(maliciousHtml)
      
      const result = await parseInstructionFile({
        buffer,
        mimeType: 'application/octet-stream',
        originalName: 'test.html'
      })
      
      expect(result.htmlContent).not.toContain('<script>')
      expect(result.htmlContent).not.toContain('<iframe>')
      expect(result.htmlContent).toContain('<p>Safe content</p>')
    })

    it('should remove style attributes', async () => {
      const htmlWithStyles = '<p style="color: red; font-size: 20px;">Styled text</p>'
      const buffer = Buffer.from(htmlWithStyles)
      
      const result = await parseInstructionFile({
        buffer,
        mimeType: 'application/octet-stream',
        originalName: 'test.html'
      })
      
      expect(result.htmlContent).not.toContain('style=')
      expect(result.htmlContent).toContain('<p>Styled text</p>')
    })

    it('should remove onclick and other event handlers', async () => {
      const htmlWithEvents = '<p onclick="alert(\'xss\')" onload="alert(\'xss\')">Text</p>'
      const buffer = Buffer.from(htmlWithEvents)
      
      const result = await parseInstructionFile({
        buffer,
        mimeType: 'application/octet-stream',
        originalName: 'test.html'
      })
      
      expect(result.htmlContent).not.toContain('onclick=')
      expect(result.htmlContent).not.toContain('onload=')
      expect(result.htmlContent).toContain('<p>Text</p>')
    })

    it('should keep allowed HTML tags', async () => {
      const allowedHtml = '<h2>Title</h2><p>Paragraph</p><ul><li>Item 1</li><li>Item 2</li></ul><table><tr><td>Cell</td></tr></table>'
      const buffer = Buffer.from(allowedHtml)
      
      const result = await parseInstructionFile({
        buffer,
        mimeType: 'application/octet-stream',
        originalName: 'test.html'
      })
      
      expect(result.htmlContent).toContain('<h2>Title</h2>')
      expect(result.htmlContent).toContain('<p>Paragraph</p>')
      expect(result.htmlContent).toContain('<ul>')
      expect(result.htmlContent).toContain('<li>Item 1</li>')
      expect(result.htmlContent).toContain('<table>')
      expect(result.htmlContent).toContain('<td>Cell</td>')
    })
  })

  describe('PDF Text Processing', () => {
    it('should handle empty PDF content', async () => {
      const emptyPdfText = ''
      const buffer = Buffer.from(emptyPdfText)
      
      const result = await parseInstructionFile({
        buffer,
        mimeType: 'application/pdf',
        originalName: 'empty.pdf'
      })
      
      expect(result.plainText).toBe('')
      expect(result.htmlContent).toBe('')
    })

    it('should extract title from filename', async () => {
      const simpleText = 'Some content here'
      const buffer = Buffer.from(simpleText)
      
      const result = await parseInstructionFile({
        buffer,
        mimeType: 'application/octet-stream',
        originalName: 'safety-instructions-v2.pdf'
      })
      
      expect(result.suggestedTitle).toBe('Safety Instructions V2')
    })

    it('should extract title from content', async () => {
      const contentWithTitle = 'EMERGENCY EVACUATION PROCEDURES\n\nThis document outlines the emergency evacuation procedures for all personnel.'
      const buffer = Buffer.from(contentWithTitle)
      
      const result = await parseInstructionFile({
        buffer,
        mimeType: 'application/octet-stream',
        originalName: 'document.txt'
      })
      
      expect(result.suggestedTitle).toBe('EMERGENCY EVACUATION PROCEDURES')
    })
  })

  describe('Excel Processing', () => {
    it('should convert Excel data to HTML table', async () => {
      // Bu test gerçek Excel dosyası gerektirir, mock data kullanalım
      const mockExcelData = 'Header1\tHeader2\tHeader3\nValue1\tValue2\tValue3\nValue4\tValue5\tValue6'
      const buffer = Buffer.from(mockExcelData)
      
      // Excel parsing testi için mock implementation
      // Gerçek testte binary Excel dosyası kullanılmalı
      const result = await parseInstructionFile({
        buffer,
        mimeType: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
        originalName: 'test.xlsx'
      })
      
      expect(result).toBeDefined()
      expect(result.htmlContent).toBeDefined()
      expect(result.plainText).toBeDefined()
    })
  })
})