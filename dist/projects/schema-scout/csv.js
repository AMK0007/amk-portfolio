const CSV = (() => {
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
  return {parseCSV};
})();
if (typeof module !== "undefined") module.exports = CSV;
