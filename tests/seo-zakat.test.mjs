import test from 'node:test';
import assert from 'node:assert/strict';
import {estimateZakat} from '../lib/zakat-estimate.ts';
import {validSlug,validDate,PUBLIC_PATHS,PRIVATE_PATHS,SITE_URL} from '../lib/site-seo.ts';
test('canonical public routes use BDB and exclude private paths',()=>{assert.equal(SITE_URL,'https://www.bdb.or.id'); assert(PUBLIC_PATHS.includes('/blog')); assert(PUBLIC_PATHS.includes('/kalkulator')); assert(!PUBLIC_PATHS.some(p=>PRIVATE_PATHS.includes(p)));});
test('reject invalid slug and date',()=>{assert(validSlug('sedekah-subuh')); assert(!validSlug('../akun')); assert(!validSlug('a?b')); assert.equal(validDate('invalid'),undefined); assert.equal(validDate('2026-04-10').toISOString(),'2026-04-10T00:00:00.000Z');});
test('income input explicit threshold',()=>{assert.equal(estimateZakat('penghasilan',8000000,7000000,0,false),200000);assert.equal(estimateZakat('penghasilan',6000000,7000000,0,false),0);assert.equal(estimateZakat('penghasilan',6000000,0,0,false),null);});
test('maal and gold require price and confirmed haul',()=>{assert.equal(estimateZakat('maal',170000000,0,2000000,true),4250000); assert.equal(estimateZakat('emas',85,0,2000000,true),4250000); assert.equal(estimateZakat('emas',85,0,2000000,false),null);assert.equal(estimateZakat('emas',84,0,2000000,true),0);assert.equal(estimateZakat('emas',85,0,0,true),null);});
