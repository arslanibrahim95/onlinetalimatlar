import { describe, expect, it } from 'vitest';
import { parseOztekResponse, parseOztekPushPayload } from '@/lib/otp/oztek-parser';
import { __oztekInternals } from '@/lib/otp/oztek-sms';

const env = {
  userId: '1',
  username: 'demo',
  password: 'pass',
  origin: 'ORIGIN',
  singleUrl: '',
  bulkUrl: '',
  statusUrl: '',
  cancelUrl: '',
};

describe('OZTEK parser', () => {
  it('parses success response', () => {
    const parsed = parseOztekResponse('1:58952:Gönderildi:2:0,010');
    expect(parsed.success).toBe(true);
    expect(parsed.code).toBe('58952');
    expect(parsed.recipientCount).toBe(2);
    expect(parsed.cost).toBeCloseTo(0.01);
  });

  it('parses error', () => {
    const parsed = parseOztekResponse('2:Yeterli bakiyeniz yok');
    expect(parsed.success).toBe(false);
    expect(parsed.description).toContain('Yeterli bakiyeniz yok');
  });

  it('parses push payload xml', () => {
    const parsed = parseOztekPushPayload('<rapor><sistemid>100</sistemid><sonuc>1</sonuc><sonucaciklama>iletildi</sonucaciklama><sonuctarih>2024-11-10 10:10:00</sonuctarih><ekbilgi>905051111111</ekbilgi></rapor>');
    expect(parsed.systemId).toBe('100');
    expect(parsed.result).toBe(1);
    expect(parsed.phone).toBe('905051111111');
  });
});

describe('OZTEK XML builder', () => {
  it('creates 1N XML', () => {
    const xml = __oztekInternals.buildOneToManyXml({
      env,
      message: 'Merhaba',
      numbers: ['5510000000'],
      options: { language: 'Normal' },
    });
    expect(xml).toContain('<mesaj>Merhaba</mesaj>');
    expect(xml).toContain('<numaralar>5510000000</numaralar>');
  });

  it('validates phone number range', () => {
    expect(() => __oztekInternals.validatePhoneNumber('4012345678')).toThrow();
    expect(__oztekInternals.validatePhoneNumber('5512345678')).toBe('5512345678');
  });
});
