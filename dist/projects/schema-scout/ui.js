const el = id => document.getElementById(id);
function node(tag,content,className) {
  const item=document.createElement(tag);
  if (content!==undefined) item.textContent=content;
  if (className) item.className=className;
  return item;
}
function metrics(items) {
  el('metrics').replaceChildren(...items.map(([label,value])=>{
    const box=node('div');box.append(node('span',label),node('b',value));return box;
  }));
}
function download(name,text,type) {
  const url=URL.createObjectURL(new Blob([text],{type}));
  const link=document.createElement('a');link.href=url;link.download=name;link.click();
  setTimeout(()=>URL.revokeObjectURL(url),1200);
}
function sourceControls(load) {
  let version=0;
  el('reset').onclick=()=>{version++;load(SAMPLE);el('dataset').textContent='Synthetic sample';el('status').textContent='Sample restored.';};
  el('file').onchange=async event=>{
    const files=[...event.target.files];event.target.value='';
    if (!files.length) return;
    const current=++version;
    try {
      if (files.reduce((s,f)=>s+f.size,0)>2*1024*1024) throw Error('Please select less than 2 MB of data.');
      const docs=await Promise.all(files.map(async f=>({title:f.name,text:await f.text()})));
      if(current!==version) return;
      load(Array.isArray(SAMPLE)?docs:docs[0].text);
      el('dataset').textContent=docs.map(d=>d.title).join(', ');el('status').textContent='Imported successfully.';
    } catch(err){if(current===version)el('status').textContent=err.message;}
  };
}
