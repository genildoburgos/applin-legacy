import { describe, expect, it } from 'vitest';
import { prepareResumePreviewHtml } from './resumePreviewHtml';

describe('prepareResumePreviewHtml', () => {
  it('injects preview framing styles into the head', () => {
    const html = prepareResumePreviewHtml('<html><head></head><body>CV</body></html>', false);

    expect(html).toContain('@media screen');
    expect(html).toContain('</head>');
    expect(html).toContain('<body>CV</body>');
  });

  it('injects anti-copy styles only in public preview mode', () => {
    const privateHtml = prepareResumePreviewHtml('<body>CV</body>', false);
    const publicHtml = prepareResumePreviewHtml('<body>CV</body>', true);

    expect(privateHtml).not.toContain('user-select:none');
    expect(publicHtml).toContain('user-select:none');
  });
});
