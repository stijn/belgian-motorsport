// The site has to be findable by its own name. Each language's home title starts with the exact name,
// then says what the site is, in at most 60 characters (what a search result shows); the name is never
// translated. The profiles named here are the ones the structured data lists as sameAs (Base.astro);
// tools/seo-check.mjs checks the built pages for the same things.
import { describe, expect, it } from 'vitest';
import { site, socials } from '../src/data/site';
import { langs, t } from '../src/i18n';

describe('the name', () => {
  it('is exactly "Belgian Motorsport"', () => {
    expect(site.name).toBe('Belgian Motorsport');
  });

  it.each(langs)('leads the home title in %s, followed by what the site is, within 60 characters', (lang) => {
    const title = t(lang).meta.title;
    const [name, ...rest] = title.split(' | ');
    expect(name).toBe(site.name);
    expect(rest, 'one descriptor after the name').toHaveLength(1);
    expect(rest[0]!.trim().length, 'the descriptor').toBeGreaterThan(10);
    expect(rest[0], 'the descriptor does not repeat the name').not.toContain(site.name);
    expect(title.length, title).toBeLessThanOrEqual(60);
  });

  it('gives each language its own descriptor', () => {
    const descriptors = langs.map((lang) => t(lang).meta.title.split(' | ')[1]);
    expect(new Set(descriptors).size).toBe(langs.length);
  });
});

describe('the profiles (sameAs in the structured data)', () => {
  it('are https addresses, each once, and include YouTube and Flickr', () => {
    const urls = socials.map((s) => s.url);
    for (const u of urls) expect(u).toMatch(/^https:\/\//);
    expect(new Set(urls).size).toBe(urls.length);
    const hosts = urls.map((u) => new URL(u).hostname);
    expect(hosts).toContain('www.youtube.com');
    expect(hosts).toContain('www.flickr.com');
  });
});
