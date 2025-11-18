import { describe, it, expect, vi, beforeEach } from 'vitest'
import { generateInstructionHtmlWithAI, isAIFormatterEnabled } from '@/lib/ai/instruction-formatter'

// Mock OpenAI
vi.mock('openai', () => {
  return {
    default: class OpenAI {
      apiKey: string
      constructor({ apiKey }: { apiKey: string }) {
        this.apiKey = apiKey
      }
      chat = {
        completions: {
          create: vi.fn().mockResolvedValue({
            choices: [{
              message: {
                content: '<h2>Test Title</h2><p>Test content</p>'
              }
            }]
          })
        }
      }
    }
  }
})

describe('AI Instruction Formatter', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  describe('isAIFormatterEnabled', () => {
    it('should return true when both API key and feature flag are enabled', () => {
      process.env.OPENAI_API_KEY = 'test-key'
      process.env.AI_INSTRUCTIONS_ENABLED = 'true'
      
      expect(isAIFormatterEnabled()).toBe(true)
    })

    it('should return false when API key is missing', () => {
      delete process.env.OPENAI_API_KEY
      process.env.AI_INSTRUCTIONS_ENABLED = 'true'
      
      expect(isAIFormatterEnabled()).toBe(false)
    })

    it('should return false when feature flag is disabled', () => {
      process.env.OPENAI_API_KEY = 'test-key'
      process.env.AI_INSTRUCTIONS_ENABLED = 'false'
      
      expect(isAIFormatterEnabled()).toBe(false)
    })

    it('should return false when feature flag is not set', () => {
      process.env.OPENAI_API_KEY = 'test-key'
      delete process.env.AI_INSTRUCTIONS_ENABLED
      
      expect(isAIFormatterEnabled()).toBe(false)
    })
  })

  describe('generateInstructionHtmlWithAI', () => {
    it('should return simple paragraphized content when AI is not available', async () => {
      delete process.env.OPENAI_API_KEY
      
      const plainText = 'This is a test instruction.\n\nIt has multiple paragraphs.'
      const meta = { title: 'Test Instruction' }
      
      const result = await generateInstructionHtmlWithAI(plainText, meta)
      
      expect(result).toContain('<p>This is a test instruction.</p>')
      expect(result).toContain('<p>It has multiple paragraphs.</p>')
    })

    it('should call AI when available and return formatted HTML', async () => {
      process.env.OPENAI_API_KEY = 'test-key'
      process.env.AI_INSTRUCTIONS_ENABLED = 'true'
      
      const plainText = 'This is a test instruction content.'
      const meta = { 
        title: 'Test Instruction',
        category: 'Safety',
        departmentName: 'Production'
      }
      
      const result = await generateInstructionHtmlWithAI(plainText, meta)
      
      expect(result).toBe('<h2>Test Title</h2><p>Test content</p>')
    })

    it('should handle AI errors gracefully', async () => {
      process.env.OPENAI_API_KEY = 'test-key'
      process.env.AI_INSTRUCTIONS_ENABLED = 'true'
      
      // Mock OpenAI to throw error
      const OpenAI = vi.fn().mockImplementation(() => ({
        chat: {
          completions: {
            create: vi.fn().mockRejectedValue(new Error('AI Error'))
          }
        }
      }))
      
      vi.doMock('openai', () => ({ default: OpenAI }))
      
      const plainText = 'This is a test instruction.'
      const meta = { title: 'Test Instruction' }
      
      const result = await generateInstructionHtmlWithAI(plainText, meta)
      
      // Should fallback to simple paragraphization
      expect(result).toContain('<p>This is a test instruction.</p>')
    })
  })

  describe('HTML Cleaning', () => {
    it('should clean AI-generated HTML properly', async () => {
      process.env.OPENAI_API_KEY = 'test-key'
      process.env.AI_INSTRUCTIONS_ENABLED = 'true'
      
      // Mock OpenAI to return HTML with unwanted elements
      const OpenAI = vi.fn().mockImplementation(() => ({
        chat: {
          completions: {
            create: vi.fn().mockResolvedValue({
              choices: [{
                message: {
                  content: '<h2>Title</h2><p style="color:red;">Content</p><script>alert("xss")</script><div class="warning">Important</div>'
                }
              }]
            })
          }
        }
      }))
      
      vi.doMock('openai', () => ({ default: OpenAI }))
      
      const plainText = 'Test content'
      const meta = { title: 'Test' }
      
      const result = await generateInstructionHtmlWithAI(plainText, meta)
      
      // Should remove script tags and style attributes but keep allowed content
      expect(result).not.toContain('<script>')
      expect(result).not.toContain('style=')
      expect(result).toContain('<h2>Title</h2>')
      expect(result).toContain('<p>Content</p>')
      expect(result).toContain('<div class="warning">Important</div>')
    })
  })
})