import { describe, it, expect } from 'vitest';
import { vscore, isHQ, rateFor } from '../src/lib/speech.js';

const v = (name, lang = 'en-US', localService = true) => ({ name, lang, localService });
const best = list => [...list].sort((a, b) => vscore(b) - vscore(a))[0].name;

describe('voice ranking', () => {
  it('puts installed Premium and Enhanced voices first', () => {
    expect(best([v('Google US English', 'en-US', false), v('Samantha'), v('Ava (Premium)')])).toBe('Ava (Premium)');
    expect(best([v('Samantha'), v('Zoe (Enhanced)')])).toBe('Zoe (Enhanced)');
  });
  it('prefers an installed voice over Chrome online Google voices', () => {
    expect(best([v('Google US English', 'en-US', false), v('Samantha')])).toBe('Samantha');
  });
  it('keeps Android Google voices, which are installed', () => {
    expect(best([v('Google US English', 'en-US', true), v('English United Kingdom', 'en-GB')])).toBe('Google US English');
  });
  it('never picks novelty voices', () => {
    expect(best([v('Bad News'), v('Zarvox'), v('Daniel', 'en-GB')])).toBe('Daniel');
    expect(best([v('Grandpa (English (US))'), v('Karen', 'en-AU')])).toBe('Karen');
  });
  it('knows which voices are the clear ones', () => {
    expect(isHQ(v('Microsoft Aria Online (Natural) - English (United States)'))).toBe(true);
    expect(isHQ(v('Samantha'))).toBe(false);
  });
});

describe('speaking rate', () => {
  it('reads a lone word a little slower', () => {
    expect(rateFor('negotiate', 'en', {})).toBe(0.8);
    expect(rateFor('Please submit the report by Friday.', 'en', {})).toBe(0.9);
    expect(rateFor('negotiate', 'en', { rateEn: 0.6 })).toBe(0.6);
    expect(rateFor('đàm phán', 'vi', {})).toBe(1);
  });
});
