const Ledger = (() => {
  function parseCSV(input) {
    const text = input.replace(/^\uFEFF/, '').replace(/\r\n?/g, '\n');
    const rows = [];
    let row = [], value = '', quoted = false, closed = false;
    for (let i = 0; i < text.length; i++) {
      const c = text[i];
      if (quoted) {
        if (c !== '"') value += c;
        else if (text[i + 1] === '"') { value += '"'; i++; }
        else { quoted = false; closed = true; }
      } else if (c === ',' || c === '\n') {
        row.push(value.trim()); value = ''; closed = false;
        if (c === '\n') { if (row.some(Boolean)) rows.push(row); row = []; }
      } else if (c === '"' && !value && !closed) quoted = true;
      else if (closed || c === '"') throw Error('Unexpected character next to a quoted field.');
      else value += c;
    }
    if (quoted) throw Error('Unclosed quote in CSV.');
    row.push(value.trim());
    if (row.some(Boolean)) rows.push(row);
    const [headers, ...data] = rows;
    if (!headers || !data.length) throw Error('Include a header and at least one data row.');
    if (headers.some(h => !h) || new Set(headers).size !== headers.length) throw Error('Each column needs a unique, nonempty header.');
    if (data.some(r => r.length !== headers.length)) throw Error('Each row must have the same number of fields as the header.');
    return {headers, data};
  }
  function money(value, row) {
    if (!/^[+-]?\d+(?:\.\d{1,2})?$/.test(value)) throw Error('Row ' + row + ' needs numeric amounts with up to two decimal places.');
    const cents = Math.round(Number(value) * 100);
    if (!Number.isSafeInteger(cents)) throw Error('Amount exceeds supported precision.');
    return cents;
  }
  function read(text) {
    const {headers, data} = parseCSV(text);
    const fields = ['month','department','budget','actual'].map(f => headers.findIndex(h => h.toLowerCase() === f));
    if (fields.includes(-1)) throw Error('Required headers are month, department, budget and actual.');
    return data.map((r,i) => {
      const [month, dept, b, a] = fields.map(j => r[j]);
      if (!/^\d{4}-(0[1-9]|1[0-2])$/.test(month) || !dept) throw Error('Row ' + (i+2) + ' needs a YYYY-MM month and a department.');
      return {month, dept, budget:money(b,i+2), actual:money(a,i+2)};
    });
  }
  function summarize(rows, month='', dept='') {
    const grouped = new Map();
    for (const r of rows) {
      if ((month && r.month !== month) || (dept && r.dept !== dept)) continue;
      const item = grouped.get(r.dept) || {dept:r.dept, budget:0, actual:0};
      item.budget += r.budget; item.actual += r.actual;
      if (![item.budget,item.actual,item.actual-item.budget].every(Number.isSafeInteger)) throw Error('Totals exceed supported precision.');
      grouped.set(r.dept,item);
    }
    return [...grouped.values()].map(r => ({...r, variance:r.actual-r.budget})).sort((a,b) => b.variance-a.variance || a.dept.localeCompare(b.dept));
  }
  return {parseCSV,read,summarize};
})();
if (typeof module !== 'undefined') module.exports = Ledger;
