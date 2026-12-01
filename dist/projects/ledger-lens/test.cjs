const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const {read,summarize,parseCSV} = require('./core');
test('sample reconciles across all departments and months', () => {
  const rows=read(fs.readFileSync(__dirname+'/example.csv','utf8'));
  assert.equal(rows.length,12);
  const infra=summarize(rows,'','Infrastructure')[0];
  assert.deepEqual(infra,{dept:'Infrastructure',budget:5500000,actual:6210000,variance:710000});
  assert.equal(summarize(rows,'2026-01','Operations')[0].variance,-55000);
});
test('CSV supports BOM, quoted commas, escaped quotes and embedded newlines',()=>{
  assert.deepEqual(parseCSV('\uFEFFdept,note\r\n"Ops, A","a ""quoted""\nline"').data,[['Ops, A','a "quoted"\nline']]);
  assert.throws(()=>parseCSV('a,b\n"unterminated,b'));
});
test('invalid data is rejected and zero budgets are retained',()=>{
  const h='month,department,budget,actual\n';
  for(const row of ['wrong,Ops,12,1','2026-01,,1,2','2026-01,Ops,0,pending','2026-02,Ops,,0']) assert.throws(()=>read(h+row));
  assert.equal(summarize(read(h+'2026-02,Ops,0,0.37'))[0].variance,37);
});
