// These previews use the same calculation and ranking functions as the full projects.
(() => {
  const id = name => document.getElementById(name);
  const rows=Ledger.read(SAMPLE);
  const usd=new Intl.NumberFormat('en-US',{style:'currency',currency:'USD',maximumFractionDigits:0});
  const signed=cents=>(cents>0?'+':'')+usd.format(cents/100);
  function renderLedger(button){
    const period=button.dataset.period;
    const grouped=Ledger.summarize(rows,period);
    const total=grouped.reduce((sum,row)=>sum+row.variance,0);
    const max=Math.max(1,...grouped.map(r=>Math.abs(r.variance)));
    id('total').textContent=signed(total);
    const label=period?button.textContent+' 2026':'Q1 2026';
    id('ledger-caption').textContent=(total>=0?'Over':'Under')+' budget in '+label;
    const bars=grouped.map(r=>{
      const bar=document.createElement('div');bar.className='barrow';
      const title=document.createElement('span');title.textContent=r.dept;
      const track=document.createElement('span');track.className='track';
      const fill=document.createElement('i');fill.style.width=Math.abs(r.variance)*100/max+'%';
      if(r.variance<0)fill.className='saving';track.append(fill);
      const value=document.createElement('span');value.className='barval';value.textContent=signed(r.variance);
      bar.append(title,track,value);return bar;
    });
    id('breakdown').replaceChildren(...bars);
    document.querySelectorAll('[data-period]').forEach(b=>b.setAttribute('aria-pressed',String(b===button)));
  }
  const periods=document.querySelectorAll('[data-period]');
  periods.forEach(b=>b.addEventListener('click',()=>renderLedger(b)));renderLedger(periods[0]);
  const documents=[
    {title:'Ingestion runbook',text:'The retry policy allows three attempts for temporary upstream failures. Each attempt waits longer than the previous one.'},
    {title:'Mapping handbook',text:'A reviewer checks a proposed field mapping when two target columns have similar meanings.'},
    {title:'Expense reporting guide',text:'A positive expense variance means actual spending exceeded the budget.'}
  ];
  const index=Passage.index(documents);
  function search(){
    const query=id('q').value.trim(), best=Passage.search(index,query)[0];
    const label=document.createElement('strong'),snippet=document.createElement('p');
    if(best){
      label.textContent=best.title+' · ¶'+best.paragraph;
      const hits=new Set(best.matched);
      for(const part of best.text.split(/([\p{L}\p{N}]+)/gu)){
        if(hits.has(part.toLowerCase())){const mark=document.createElement('mark');mark.textContent=part;snippet.append(mark);}
        else snippet.append(document.createTextNode(part));
      }
    }else{
      label.textContent=query?'No matching passage':'Search the sample collection';
      snippet.textContent='Try “retry policy”, “field mapping”, or “expense variance”.';
    }
    id('hit').replaceChildren(label,snippet);
  }
  id('quicksearch').addEventListener('submit',e=>{e.preventDefault();search();});search();
})();
