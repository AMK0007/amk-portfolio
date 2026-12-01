const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const {parseCSV}=require('./csv');
const {propose,inspect,validate}=require('./core');
test('sample identifies date and amount anomalies and an unmapped field',()=>{
  const {headers,data}=parseCSV(fs.readFileSync(__dirname+'/example.csv','utf8'));
  const fields=validate(headers,data,headers.map(propose));
  assert.deepEqual(fields.map(f=>f.target),['date','account_code','department','amount','description',null]);
  assert.equal(fields[0].invalid,1);assert.equal(fields[2].missing,1);assert.equal(fields[3].example,'pending');
});
test('aliases handle camelCase and quality checks handle leap years',()=>{
  assert.equal(propose('postingDate'),'date');
  assert.equal(inspect(['2024-02-29','2025-02-29',''],'date').invalid,1);
});
test('duplicate or wholly empty mappings are rejected',()=>{
  assert.throws(()=>validate(['a','b'],[['1','2']],['amount','amount']));
  assert.throws(()=>validate(['a'],[['1']],['']));
});
