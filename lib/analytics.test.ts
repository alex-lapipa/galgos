import { expect, it } from 'vitest';
import { analyticsId, researchPagePath } from './analytics';

it('drops query and fragment details from analytics paths', () => {
  expect(researchPagePath('/ask?q=private#source')).toBe('https://www.querodias.com/ask');
  expect(researchPagePath('//external.example/?q=private')).toBe('https://www.querodias.com//external.example/');
  expect(analyticsId('G-123ABC')).toBe('G-123ABC');
  expect(analyticsId('anything else')).toBeUndefined();
});
