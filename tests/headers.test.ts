// public/_headers allows the inline head script and the speculation rules in src/layouts/Base.astro
// by their hashes. If someone changes either and forgets the hash, every browser would block it: this
// test catches that.
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

const layout = readFileSync(new URL('../src/layouts/Base.astro', import.meta.url), 'utf8');
const headers = readFileSync(new URL('../public/_headers', import.meta.url), 'utf8');

describe('Content-Security-Policy', () => {
  it('allows the head script in Base.astro by its hash', () => {
    const m = layout.match(/<script is:inline>([\s\S]*?)<\/script>/);
    expect(m, 'the inline head script').toBeTruthy();
    const hash = createHash('sha256').update(m![1]!).digest('base64');
    expect(headers).toContain(`'sha256-${hash}'`);
  });
  it('allows the speculation rules in Base.astro by their hash', () => {
    // 'inline-speculation-rules' covers rules the HTML parser inserted; Chromium wants the hash as well
    // once a view transition has swapped the document.
    const m = layout.match(/<script is:inline type="speculationrules">([\s\S]*?)<\/script>/);
    expect(m, 'the speculation rules').toBeTruthy();
    const hash = createHash('sha256').update(m![1]!).digest('base64');
    expect(headers).toContain(`'sha256-${hash}'`);
  });
});
