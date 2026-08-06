import { describe, expect, it } from 'vitest';
import { NextRequest } from 'next/server';
import { pickForwardHeaders } from './bff';

describe('pickForwardHeaders', () => {
  it('forwards public resume access and extraction tokens', () => {
    const request = new NextRequest('http://localhost/api/resumes/public/extractions/id/status', {
      headers: {
        accept: 'application/json',
        'x-request-id': 'request-1',
        'x-resume-edit-token': 'edit-token',
        'x-resume-extraction-token': 'extraction-token',
      },
    });

    const headers = pickForwardHeaders(request);

    expect(headers.get('accept')).toBe('application/json');
    expect(headers.get('x-request-id')).toBe('request-1');
    expect(headers.get('x-resume-edit-token')).toBe('edit-token');
    expect(headers.get('x-resume-extraction-token')).toBe('extraction-token');
  });

  it('does not forward multipart content-type without the browser boundary', () => {
    const request = new NextRequest('http://localhost/api/resumes/public/extractions', {
      method: 'POST',
      headers: {
        'content-type': 'multipart/form-data',
      },
    });

    expect(pickForwardHeaders(request).has('content-type')).toBe(false);
  });
});
