import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { publicImage } from '../lib/public-image.ts';

const src = 'https://cdn.sanity.io/images/ks29gg6v/production/8823be8b16d8aea74637038af8a085115ec80545-1920x1080.png';
test('public Sanity images use sized, format-optimized variants and preserve asset', () => {
  const output = publicImage(src,[320,640,960],'390px');
  assert.equal(output.src,src+'?w=320&fit=max&q=80&fm=webp');
  assert.equal(output.sizes,'390px');
  assert.equal(output.srcSet.split(', ').length,3);
  assert(output.srcSet.endsWith('?w=960&fit=max&q=80&fm=webp 960w'));
});
test('do not upscale small images, and use exact intrinsic width descriptors', () => {
  const small = src.replace('1920x1080','200x100');
  const result = publicImage(small,[128,256,384],'112px');
  assert.equal(result.srcSet.split(', ').length,2);
  assert(result.srcSet.endsWith('?w=200&fit=max&q=80&fm=webp 200w'));
});
test('preserve external, signed, already-transformed and animated photos verbatim', () => {
  for (const input of [src+'?rect=30,20,100,100',src+'?signature=abc',src.replace('.png','.gif'),src.replace('cdn.sanity.io','cdn.sanity.io.evil.example'),'/images/zakat.jpg','https://example.com/pic.webp']) {
    assert.deepEqual(publicImage(input,[128,256],'112px'),{src:input});
  }
});
test('fallback derives from the same BDB banner, with available local files', () => {
  for (const input of [null,'','/images/banner.png','https://www.bdb.or.id/images/banner.png']) {
    const out=publicImage(input,[128,256,384],'112px');
    assert.equal(out.src,'/images/perf-v1/banner-240.webp');
    assert(existsSync(new URL('../public'+out.src,import.meta.url)));
    assert(out.srcSet.includes('banner-240.webp 240w'));
  }
});
test('hero fallback supports high-density display without a missing asset', () => {
  const out=publicImage(null,[320,640,960],'390px');
  for (const item of out.srcSet.split(', ')) {
    assert(existsSync(new URL('../public'+item.split(' ')[0],import.meta.url)));
  }
  assert(out.srcSet.endsWith('banner-960.webp 960w'));
});
