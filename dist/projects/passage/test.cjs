const test=require('node:test');
const assert=require('node:assert/strict');
const {index,search}=require('./core');
const idx=index([{title:'A',text:'Retry the upload.\n\nA unique delivery key skips duplicates.'},{title:'B',text:'Retry policy and retry timing.'}]);
test('ranked result has exact text, terms and source location',()=>{
  const top=search(idx,'RETRY policy')[0];
  assert.equal(top.title,'B');assert.deepEqual(top.matched,['retry','policy']);
  assert.equal(top.text,'Retry policy and retry timing.');assert.ok(top.score>0);
  assert.equal(search(idx,'duplicates')[0].paragraph,2);
});
test('empty, missing and repeated terms have defined behavior',()=>{
  assert.deepEqual(search(idx,'!!!'),[]);assert.deepEqual(search(idx,'unavailable'),[]);
  assert.deepEqual(search(idx,'retry retry'),search(idx,'retry'));
  assert.deepEqual(search(index([]),'hello'),[]);
});
test('unicode text remains searchable',()=>assert.equal(search(index([{title:'Note',text:'A résumé in English.'}]),'résumé').length,1));
