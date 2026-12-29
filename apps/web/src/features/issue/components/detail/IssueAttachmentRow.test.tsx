import assert from 'node:assert/strict';
import { afterEach, describe, it } from 'node:test';
import { renderToStaticMarkup } from 'react-dom/server';
import { NextIntlClientProvider } from 'next-intl';
import common from '../../../../../messages/en/common.json';
import issue from '../../../../../messages/en/issue.json';
import { setDisplayTimeFormat, setDisplayTimezone } from '@/utils/dates';
import IssueAttachmentRow from './IssueAttachmentRow';

const attachment = {
  id: 'f-1',
  filename: 'quarterly-report-with-a-very-long-name-that-wraps-instead-of-disappearing.pdf',
  contentType: 'application/pdf',
  sizeBytes: 2048,
  createdAt: '2001-01-02T09:05:00.000Z',
  url: '/media/attachments/f-1/raw',
};

function renderRow(readOnly = false, commentCount = 0) {
  return renderToStaticMarkup(
    <NextIntlClientProvider locale="en" messages={{ common, issue }} timeZone="UTC">
      <IssueAttachmentRow
        attachment={{ ...attachment, commentCount }}
        thumbnailUrl={attachment.url}
        onOpen={() => {}}
        onInsert={() => {}}
        onAnnotate={() => {}}
        onDelete={() => {}}
        readOnly={readOnly}
      />
    </NextIntlClientProvider>,
  );
}

afterEach(() => {
  setDisplayTimezone('');
  setDisplayTimeFormat('system');
});

describe('IssueAttachmentRow', () => {
  it('shows the whole filename rather than truncating it', () => {
    const markup = renderRow();

    assert.ok(markup.includes(attachment.filename));
    assert.ok(markup.includes('wrap-anywhere'));
    assert.ok(!markup.includes('truncate'));
  });

  it('shows when the file was uploaded, on the reader clock', () => {
    setDisplayTimezone('Asia/Tokyo');
    setDisplayTimeFormat('24h');
    const markup = renderRow();
    const time = markup.match(/<time dateTime="([^"]+)"[^>]*>(.*?)<\/time>/);

    assert.equal(time?.[1], attachment.createdAt);
    assert.ok(time?.[2].includes('Jan 2, 2001'));
    assert.ok(time?.[2].includes('18:05'));
  });

  it('keeps its actions visible instead of hiding them behind hover', () => {
    const markup = renderRow();

    assert.ok(!markup.includes('group-hover:flex'));
    assert.ok(!markup.includes('group-focus-within:flex'));
    for (const label of ['Insert', 'Download', 'Delete']) {
      assert.ok(markup.includes(`aria-label="${label}`), label);
    }
  });

  it('keeps files embedded in comments protected', () => {
    const markup = renderRow(false, 2);
    assert.ok(markup.includes('In 2 comments'));
    assert.ok(!markup.includes('aria-label="Delete'));
  });

  it('leaves only download for a reader', () => {
    const markup = renderRow(true);

    assert.ok(markup.includes('aria-label="Download'));
    assert.ok(!markup.includes('aria-label="Insert'));
    assert.ok(!markup.includes('aria-label="Delete'));
  });
});
