const Passage = (() => {
  const tokens = text => text.toLowerCase().normalize('NFKC').match(/[\p{L}\p{N}]+/gu) || [];
  function index(documents) {
    const chunks = [];
    const frequency = new Map();
    for (const doc of documents) {
      const paras = doc.text.trim().split(/\n\s*\n/);
      paras.forEach((para,i) => {
        const words = tokens(para);
        if (!words.length) return;
        const counts = new Map();
        for (const w of words) counts.set(w,(counts.get(w)||0)+1);
        for (const w of counts.keys()) frequency.set(w,(frequency.get(w)||0)+1);
        chunks.push({title:doc.title, paragraph:i+1, text:para, counts, length:words.length});
      });
    }
    const average = chunks.reduce((n,c) => n+c.length,0)/(chunks.length || 1);
    return {chunks, frequency, average};
  }
  function search(idx, query) {
    const terms = [...new Set(tokens(query))];
    return idx.chunks.map(c => {
      let score = 0;
      const matched = [];
      for (const t of terms) {
        const tf = c.counts.get(t);
        if (!tf) continue;
        matched.push(t);
        const df = idx.frequency.get(t);
        const idf = Math.log(1+(idx.chunks.length-df+0.5)/(df+0.5));
        score += idf*tf*2.2/(tf+1.2*(0.25+0.75*c.length/idx.average));
      }
      return {title:c.title,paragraph:c.paragraph,text:c.text,score,matched};
    }).filter(r => r.score>0).sort((a,b) => b.score-a.score);
  }
  return {tokens,index,search};
})();
if (typeof module !== 'undefined') module.exports = Passage;
