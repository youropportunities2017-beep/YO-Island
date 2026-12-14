import assert from 'node:assert/strict';
import {test} from 'node:test';
import '../js/localization.js';
const l=globalThis.YOLocalization;
test('all three dictionaries share the same nonempty keys and unknown language falls back to Armenian',()=>{const keys=Object.keys(l.dictionaries.hy);assert.ok(keys.length>=60);for(const lang of l.languages){assert.deepEqual(Object.keys(l.dictionaries[lang]),keys);assert.ok(Object.values(l.dictionaries[lang]).every(v=>typeof v==='string'&&v.length>0))}assert.equal(l.t('visitor-settings','en'),'Settings');assert.equal(l.t('visitor-settings','ru'),'Настройки');assert.equal(l.t('visitor-settings','xx'),'Կարգավորումներ');assert.equal(l.t('unrecognized','en'),'unrecognized')});
test('static phrases translate only exact known Armenian labels',()=>{assert.equal(l.phrase('Տեքստի չափ','en'),'Text size');assert.equal(l.phrase('Տեքստի չափ','ru'),'Размер текста');assert.equal(l.phrase('My custom title','ru'),'My custom title')});
