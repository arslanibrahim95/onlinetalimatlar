import { describe, it, expect } from 'vitest'

// Test the HTML sanitization function directly
function sanitizeHtml(html: string): string {
  const ALLOWED_HTML_TAGS = [
    'h1', 'h2', 'h3', 'h4', 'h5', 'h6',
    'p', 'br', 'strong', 'em', 'u', 'i', 'b',
    'ul', 'ol', 'li',
    'table', 'thead', 'tbody', 'tr', 'th', 'td',
    'div', 'span', 'blockquote', 'pre', 'code'
  ]

  // HTML sanitizasyon fonksiyonu
  const allowedTagsPattern = ALLOWED_HTML_TAGS.join('|')
  
  // İzin verilen etiketler hariç tüm HTML etiketlerini kaldır
  const regex = new RegExp(`<(?!/?(?:${allowedTagsPattern})\\b)[^>]*>`, 'gi')
  let sanitized = html.replace(regex, '')
  
  // Style attribute'larını temizle
  sanitized = sanitized.replace(/style="[^"]*"/gi, '')
  
  // Potansiyel olarak tehlikeli attribute'ları temizle
  sanitized = sanitized.replace(/on\w+="[^"]*"/gi, '') // onclick, onload vb.
  sanitized = sanitized.replace(/javascript:/gi, '')
  
  // Script ve style etiketlerini tamamen kaldır
  sanitized = sanitized.replace(/<script[^>]*>[\s\S]*?<\/script>/gi, '')
  sanitized = sanitized.replace(/<style[^>]*>[\s\S]*?<\/style>/gi, '')
  
  return sanitized.trim()
}

describe('HTML Sanitization', () => {
  it('should remove dangerous HTML tags', () => {
    const maliciousHtml = '<script>alert("xss")</script><p>Safe content</p><iframe src="evil.com"></iframe>'
    const result = sanitizeHtml(maliciousHtml)
    
    expect(result).not.toContain('<script>')
    expect(result).not.toContain('</script>')
    expect(result).not.toContain('<iframe>')
    expect(result).toContain('<p>Safe content</p>')
  })

  it('should remove style attributes', () => {
    const htmlWithStyles = '<p style="color: red; font-size: 20px;">Styled text</p>'
    const result = sanitizeHtml(htmlWithStyles)
    
    expect(result).not.toContain('style=')
    expect(result).toContain('<p>Styled text</p>')
    expect(result).toContain('<p') // Should have opening p tag
    expect(result).toContain('</p>') // Should have closing p tag
  })

  it('should remove onclick and other event handlers', () => {
    const htmlWithEvents = '<p onclick="alert(\'xss\')" onload="alert(\'xss\')">Text</p>'
    const result = sanitizeHtml(htmlWithEvents)
    
    expect(result).not.toContain('onclick=')
    expect(result).not.toContain('onload=')
    expect(result).toContain('<p>Text</p>')
    expect(result).toContain('<p') // Should have opening p tag
    expect(result).toContain('</p>') // Should have closing p tag
  })

  it('should keep allowed HTML tags', () => {
    const allowedHtml = '<h2>Title</h2><p>Paragraph</p><ul><li>Item 1</li><li>Item 2</li></ul><table><tr><td>Cell</td></tr></table>'
    const result = sanitizeHtml(allowedHtml)
    
    expect(result).toContain('<h2>Title</h2>')
    expect(result).toContain('<p>Paragraph</p>')
    expect(result).toContain('<ul>')
    expect(result).toContain('<li>Item 1</li>')
    expect(result).toContain('<table>')
    expect(result).toContain('<td>Cell</td>')
  })

  it('should remove javascript: URLs', () => {
    const htmlWithJs = '<a href="javascript:alert(\'xss\')">Click me</a>'
    const result = sanitizeHtml(htmlWithJs)
    
    expect(result).not.toContain('javascript:')
  })

  it('should handle empty input', () => {
    const result = sanitizeHtml('')
    expect(result).toBe('')
  })

  it('should handle plain text', () => {
    const result = sanitizeHtml('Plain text without HTML')
    expect(result).toBe('Plain text without HTML')
  })
})