const Scout = (() => {
  const rules = [
    {name:'date', aliases:['posting date','date','txn date','transaction date'], check:v => {
      if (!/^\d{4}-\d{2}-\d{2}$/.test(v)) return false;
      const d = new Date(v+'T00:00:00Z');
      return Number.isFinite(d.valueOf()) && d.toISOString().slice(0,10) === v;
    }},
    {name:'account_code', aliases:['gl','gl code','account code','account','ledger code'], check:v => /^[\w.-]+$/.test(v)},
    {name:'department', aliases:['department','dept','cost center','cost centre'], check:v => !!v.trim()},
    {name:'amount', aliases:['amount','net amount','transaction amount','total'], check:v => /^[+-]?\d+(\.\d{1,2})?$/.test(v)},
    {name:'description', aliases:['description','memo','narrative','details'], check:v => !!v.trim()}
  ];
  const normalize = s => s.replace(/([a-z])([A-Z])/g,'$1 $2').toLowerCase().replace(/[^a-z0-9]+/g,' ').trim();
  function propose(header) {
    return rules.find(rule => rule.aliases.includes(normalize(header)))?.name || '';
  }
  function inspect(values,target) {
    const rule = rules.find(r => r.name === target);
    const populated = values.filter(Boolean);
    const invalid = rule ? populated.filter(v => !rule.check(v)) : [];
    return {missing: values.length-populated.length, distinct:new Set(populated).size, invalid:invalid.length, example:invalid[0] || ''};
  }
  function validate(headers, rows, choices) {
    const selected = choices.filter(Boolean);
    if (!selected.length) throw Error('Choose at least one target before export.');
    if (new Set(selected).size !== selected.length) throw Error('Each target can be assigned only once.');
    return headers.map((source,i) => ({source,target:choices[i] || null,...inspect(rows.map(r => r[i]),choices[i])}));
  }
  return {rules,propose,inspect,validate};
})();
if (typeof module !== 'undefined') module.exports = Scout;
