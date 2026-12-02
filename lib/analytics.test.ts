import { expect, it } from 'vitest';
import { analyticsId, externalReferrerOrigin, researchPagePath, tagManagerEvent, tagManagerId } from './analytics';

it('drops query and fragment details from analytics paths', () => {
  expect(researchPagePath('/ask?q=private#source')).toBe('https://www.querodias.com/ask');
  expect(researchPagePath('//external.example/?q=private')).toBe('https://www.querodias.com//external.example/');
  expect(analyticsId('G-123ABC')).toBe('G-123ABC');
  expect(analyticsId('anything else')).toBeUndefined();
});

it('uses the GTM event schema without retaining query text or an earlier outcome', () => {
  expect(tagManagerId('GTM-KHXSP5VS')).toBe('GTM-KHXSP5VS');
  expect(tagManagerId('GTM-KHXSP5VS&preview=unexpected')).toBeUndefined();
  expect(tagManagerEvent('ask_complete', '/ask?q=synthetic', 'https://www.google.es/', 'ok')).toEqual({
    event: 'ask_complete',
    galgos_page_location: 'https://www.querodias.com/ask',
    galgos_page_referrer: 'https://www.google.es/',
    galgos_result: 'ok',
  });
  expect(tagManagerEvent('page_view', '/archive', '').galgos_result).toBeNull();
});

it('preserves referral domains without sending paths, queries, fragments or credentials', () => {
  expect(externalReferrerOrigin('https://www.google.es/search?q=private#results')).toBe('https://www.google.es/');
  expect(externalReferrerOrigin('https://chatgpt.com/c/private')).toBe('https://chatgpt.com/');
  expect(externalReferrerOrigin('https://www.querodias.com/ask?q=private')).toBe('');
  expect(externalReferrerOrigin('https://querodias.com/archive')).toBe('');
  expect(externalReferrerOrigin('https://user:password@example.com/')).toBe('');
  expect(externalReferrerOrigin('android-app://com.google.android.googlequicksearchbox')).toBe('');
  expect(externalReferrerOrigin('')).toBe('');
});
