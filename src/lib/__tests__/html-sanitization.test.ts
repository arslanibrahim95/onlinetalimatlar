import { describe, it, expect } from 'vitest'
import { sanitizeInstructionHtml } from '@/lib/instruction/sanitizer'

describe('HTML Sanitization', () => {
  it('should remove dangerous HTML tags', () => {
    const maliciousHtml = '<script>alert("xss")</script><p>Safe content</p><iframe src="evil.com"></iframe>'
    const result = sanitizeInstructionHtml(maliciousHtml)
    
    expect(result).not.toContain('<script>')
    expect(result).not.toContain('</script>')
    expect(result).not.toContain('<iframe>')
    expect(result).toContain('<p>Safe content</p>')
  })

  it('should remove style attributes', () => {
    const htmlWithStyles = '<p style="color: red; font-size: 20px;">Styled text</p>'
    const result = sanitizeInstructionHtml(htmlWithStyles)
    
    expect(result).not.toContain('style=')
    expect(result).toContain('<p>Styled text</p>')
    expect(result).toContain('<p') // Should have opening p tag
    expect(result).toContain('</p>') // Should have closing p tag
  })

  it('should remove onclick and other event handlers', () => {
    const htmlWithEvents = '<p onclick="alert(\'xss\')" onload="alert(\'xss\')">Text</p>'
    const result = sanitizeInstructionHtml(htmlWithEvents)
    
    expect(result).not.toContain('onclick=')
    expect(result).not.toContain('onload=')
    expect(result).toContain('<p>Text</p>')
    expect(result).toContain('<p') // Should have opening p tag
    expect(result).toContain('</p>') // Should have closing p tag
  })

  it('should keep allowed HTML tags', () => {
    const allowedHtml = '<h2>Title</h2><p>Paragraph</p><ul><li>Item 1</li><li>Item 2</li></ul><table><tr><td>Cell</td></tr></table>'
    const result = sanitizeInstructionHtml(allowedHtml)
    
    expect(result).toContain('<h2>Title</h2>')
    expect(result).toContain('<p>Paragraph</p>')
    expect(result).toContain('<ul>')
    expect(result).toContain('<li>Item 1</li>')
    expect(result).toContain('<table>')
    expect(result).toContain('<td>Cell</td>')
  })

  it('should remove javascript: URLs', () => {
    const htmlWithJs = '<a href="javascript:alert(\'xss\')">Click me</a>'
    const result = sanitizeInstructionHtml(htmlWithJs)
    
    expect(result).not.toContain('javascript:')
  })

  it('should handle empty input', () => {
    const result = sanitizeInstructionHtml('')
    expect(result).toBe('')
  })

  it('should handle plain text', () => {
    const result = sanitizeInstructionHtml('Plain text without HTML')
    expect(result).toBe('Plain text without HTML')
  })
})
