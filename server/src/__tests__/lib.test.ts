import { describe, it, expect } from 'vitest';
import { slugify, HttpError } from '../lib/http.js';

describe('slugify', () => {
  it('lowercases and replaces spaces with hyphens', () => {
    expect(slugify('SACCO Management System')).toBe('sacco-management-system');
  });

  it('strips leading and trailing hyphens', () => {
    expect(slugify('  hello world  ')).toBe('hello-world');
  });

  it('collapses multiple non-word characters into one hyphen', () => {
    expect(slugify('AI & Innovation Lab!')).toBe('ai-innovation-lab');
  });

  it('handles Amharic / Unicode letters', () => {
    const result = slugify('ቴና ሌሶ');
    expect(result).toMatch(/^[\p{L}\p{N}-]+$/u);
    expect(result).not.toMatch(/^-|-$/);
  });

  it('truncates at 80 characters', () => {
    const long = 'a'.repeat(100);
    expect(slugify(long)).toHaveLength(80);
  });

  it('returns empty string for punctuation-only input', () => {
    expect(slugify('!!!---')).toBe('');
  });
});

describe('HttpError', () => {
  it('carries the HTTP status and message', () => {
    const err = new HttpError(404, 'Not found.');
    expect(err.status).toBe(404);
    expect(err.message).toBe('Not found.');
  });

  it('is an instance of Error', () => {
    expect(new HttpError(500, 'boom')).toBeInstanceOf(Error);
  });

  it('accepts an optional details payload', () => {
    const details = { field: 'email' };
    const err = new HttpError(422, 'Validation error.', details);
    expect(err.details).toEqual(details);
  });
});
