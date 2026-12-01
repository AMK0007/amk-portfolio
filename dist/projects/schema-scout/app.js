let table, choices;
function render(focus=-1){
  metrics([['Source rows',table.data.length],['Source fields',table.headers.length],['Mapped fields',choices.filter(Boolean).length]]);
  el('rows').replaceChildren(...table.headers.map((h,i)=>{
    const vals=table.data.map(r=>r[i]);const stats=Scout.inspect(vals,choices[i]);const tr=node('tr'),source=node('td',h);
    source.append(node('small','Example: '+(vals.find(Boolean)||'empty')));
    const target=node('td'),select=node('select');select.setAttribute('aria-label','Target for '+h);
    select.add(new Option('Skip field',''));Scout.rules.forEach(r=>select.add(new Option(r.name,r.name)));select.value=choices[i];
    select.onchange=()=>{choices[i]=select.value;el('status').textContent='';render(i);};target.append(select);
    const quality=node('td',choices[i]?(stats.invalid+' invalid · '+stats.missing+' blank'):'Skipped',stats.invalid?'warn':'');
    quality.append(node('small',stats.example?'Check: '+stats.example:stats.distinct+' distinct values'));
    tr.append(source,target,quality);return tr;
  }));
  if(focus>=0) el('rows').querySelectorAll('select')[focus].focus();
}
function load(text){table=CSV.parseCSV(text);choices=table.headers.map(Scout.propose);render();}
el('export').onclick=()=>{
  try {const fields=Scout.validate(table.headers,table.data,choices);
    download('field-mapping.json',JSON.stringify({schema_version:1,rows:table.data.length,fields},null,2),'application/json');el('status').textContent='Mapping exported with quality findings.';
  } catch(err){el('status').textContent=err.message;}
};
load(SAMPLE);sourceControls(load);
