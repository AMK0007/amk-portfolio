let idx;
function render(){
  const query=el('query').value.trim(), results=Passage.search(idx,query);
  el('count').textContent=results.length+' of '+idx.chunks.length+' passages';
  el('results').replaceChildren(...results.slice(0,50).map(r=>{
    const article=node('article'), quote=node('p');const hits=new Set(r.matched);
    for(const part of r.text.split(/([\p{L}\p{N}]+)/gu)){
      if(hits.has(part.toLowerCase().normalize('NFKC')))quote.append(node('mark',part));else quote.append(document.createTextNode(part));
    }
    article.append(node('h3',r.title+' · ¶'+r.paragraph),quote,node('small','BM25 score '+r.score.toFixed(2)+' · Matched '+r.matched.join(', ')));return article;
  }));
  if(!results.length)el('results').append(node('p',query?'No matching terms. Try a word that appears in the documents.':'Enter a term to search the collection.'));
  if(results.length>50)el('results').append(node('p','Showing the 50 highest-scoring passages.'));
}
function load(docs){const next=Passage.index(docs);if(!next.chunks.length)throw Error('The selected files contain no searchable text.');idx=next;render();}
el('searchform').onsubmit=e=>{e.preventDefault();render();};
for(const term of ['retry policy','field mapping','expense variance']){
  const b=node('button',term);b.onclick=()=>{el('query').value=term;render();};el('suggest').append(b);
}
load(SAMPLE);sourceControls(load);
