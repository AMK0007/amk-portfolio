let rows=[], summary=[];
const usd=c=>new Intl.NumberFormat('en-US',{style:'currency',currency:'USD'}).format(c/100);
function options(id,values,label) {
  el(id).replaceChildren(new Option(label,''),...[...new Set(values)].sort().map(s=>new Option(s,s)));
}
function render(){
  summary=Ledger.summarize(rows,el('month').value,el('dept').value);
  const sum=k=>summary.reduce((s,r)=>s+r[k],0);
  metrics([['Budget',usd(sum('budget'))],['Actual',usd(sum('actual'))],['Variance',usd(sum('variance'))]]);
  el('rows').replaceChildren(...summary.map(r=>{
    const tr=node('tr');tr.append(node('td',r.dept),node('td',usd(r.budget)),node('td',usd(r.actual)),node('td',usd(r.variance),r.variance>0?'warn':''));return tr;
  }));
  if(!summary.length){const td=node('td','No rows match this filter.');td.colSpan=4;const tr=node('tr');tr.append(td);el('rows').append(tr);}
}
function load(text){
  const next=Ledger.read(text);Ledger.summarize(next);
  rows=next;options('month',rows.map(r=>r.month),'All months');options('dept',rows.map(r=>r.dept),'All departments');render();
}
el('month').onchange=render;el('dept').onchange=render;
el('export').onclick=()=>{
  const safe=s=>'"'+(/^[=+@\-\t\r]/.test(s)?"'":'')+s.replace(/"/g,'""')+'"';
  const lines=summary.map(r=>[safe(r.dept),...( ['budget','actual','variance'].map(k=>(r[k]/100).toFixed(2)))].join(','));
  download('expense-summary.csv',['department,budget,actual,variance',...lines].join('\r\n'),'text/csv');
};
load(SAMPLE);sourceControls(load);
