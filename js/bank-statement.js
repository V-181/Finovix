const statementDate = (value) => {
  const iso = /^(\d{4})[./-](\d{1,2})[./-](\d{1,2})$/.exec(value);
  const local = /^(\d{1,2})[./-](\d{1,2})[./-](\d{2}|\d{4})$/.exec(value);
  if (!iso && !local) return null;
  const [, y, m, d] = iso || [null, local[3], local[2], local[1]];
  const date = [(y.length === 2 ? "20" + y : y), m.padStart(2,"0"), d.padStart(2,"0")].join("-");
  const parsed = new Date(date);
  return !Number.isNaN(+parsed) && parsed.toISOString().slice(0,10) === date ? date : null;
};

function statementAmount(text) {
  const cleaned = text.trim().replace(/^(?:₹|INR|Rs\.?)\s*/i, "");
  if (/^(?:[-–—])?$/.test(cleaned)) return 0;
  if (!/^(?:\d+|\d{1,3}(?:,\d{2})*,\d{3}|\d{1,3}(?:,\d{3})+)(?:\.\d{1,2})?$/.test(cleaned)) return NaN;
  const amount = Number(cleaned.replaceAll(",",""));
  return Number.isSafeInteger(Math.round(amount * 100)) ? amount : NaN;
}

function statementLines(items) {
  const lines = [];
  for (const item of items.filter(item => item.str?.trim()).sort((a,b) => b.transform[5] - a.transform[5])) {
    const y = item.transform[5];
    const last = lines.at(-1);
    if (last && Math.abs(last.y-y) <= 2) last.items.push(item);
    else lines.push({y,items:[item]});
  }
  return lines.map(({items}) => {
    const cells = [];
    for (const item of items.sort((a,b) => a.transform[4]-b.transform[4])) {
      const x = item.transform[4], right = x + item.width;
      const last = cells.at(-1);
      if (last && x-last.right < 6) {
        last.text += (x-last.right > 1 ? " " : "") + item.str.trim();
        last.right = Math.max(last.right,right);
      } else cells.push({x,right,text:item.str.trim()});
    }
    return cells;
  });
}

function statementHeader(cells) {
  const find = pattern => cells.find(cell => pattern.test(cell.text));
  const date = find(/^(?:(?:txn|tran|transaction|posting|booking)\.?\s+)?date$/i);
  const title = find(/\b(description|narration|particulars|details|remarks)\b/i);
  const debit = find(/\b(debit|withdrawals?|withdrawn|dr)\b/i);
  const credit = find(/\b(credit|deposits?|credited|cr)\b/i);
  const balance = find(/\bbalance\b/i);
  if (!date || !title || !debit || !credit || date.x >= title.x) return null;
  const amounts = [{cell:debit,key:"debit"},{cell:credit,key:"credit"}];
  if (balance) amounts.push({cell:balance,key:"balance"});
  amounts.sort((a,b) => a.cell.x-b.cell.x);
  return amounts[0].cell.x > title.x ? {date,title,amounts} : null;
}

function convertStatement(pageItems) {
  const transactions = [];
  let header, skipped = 0, textFound = false;
  for (const items of pageItems) for (const cells of statementLines(items)) {
    textFound = true;
    const nextHeader = statementHeader(cells);
    if (nextHeader) { header = nextHeader; continue; }
    if (!header) continue;
    const dateCell = cells.find(cell => Math.abs(cell.x-header.date.x) < 18);
    const date = dateCell && statementDate(dateCell.text);
    if (!date) {
      if (dateCell && /^\d{1,4}[./-]\d/.test(dateCell.text)) skipped++;
      continue;
    }
    const data = {debit:"",credit:"",balance:""};
    const title = [];
    for (const cell of cells) {
      if (cell === dateCell || cell.x < header.title.x-12) continue;
      const center = (cell.x+cell.right)/2;
      const candidates = header.amounts;
      if (center < (header.title.right+candidates[0].cell.x)/2) {
        title.push(cell.text);
      } else {
        const nearest = candidates.reduce((best, candidate) =>
          Math.abs(center-(candidate.cell.x+candidate.cell.right)/2) <
          Math.abs(center-(best.cell.x+best.cell.right)/2) ? candidate : best);
        data[nearest.key] = [data[nearest.key],cell.text].filter(Boolean).join(" ");
      }
    }
    const debit = statementAmount(data.debit), credit = statementAmount(data.credit);
    if (!Number.isFinite(debit) || !Number.isFinite(credit) || (debit > 0) === (credit > 0)) {
      skipped++;
      continue;
    }
    transactions.push({date,title:(title.join(" ") || "Bank transaction").slice(0,90),
      amount:debit || credit,type:debit ? "Expense" : "Income",category:"Others",repeat:false});
  }
  if (!textFound) throw Error("This PDF has no selectable text. Use a text-based statement or your bank’s CSV export.");
  if (!transactions.length) throw Error("No transactions found. Use a statement with Date, Description, Debit and Credit columns.");
  return {transactions, skipped};
}

function statementCSV(transactions) {
  const quote = value => '"' + String(value).replace(/^[\s\uFEFF]*[=+@-]/, "'$&").replaceAll('"','""') + '"';
  const fields = ["title","amount","type","category","date","repeat"];
  return [fields.join(","), ...transactions.map(row => fields.map(key => quote(row[key])).join(","))].join("\r\n");
}

function openStatementConverter() {
  popup("Convert bank statement PDF",
    '<form id="statement-converter"><p>Choose a text-based statement with separate debit and credit columns. The file and password stay in your browser.</p>' +
    '<label>Bank statement PDF<input name="statement" type="file" accept=".pdf,application/pdf" required></label>' +
    '<label>PDF password (if required)<input name="pdfPassword" type="password" autocomplete="off"></label>' +
    '<p role="status" aria-live="polite"></p><button class="primary">Convert and import transactions</button></form>');
  const form = document.getElementById("statement-converter");
  form.onsubmit = async event => {
    event.preventDefault();
    const {statement,pdfPassword} = form.elements;
    const file = statement.files[0];
    const status = form.querySelector("[role=status]");
    if (!file || file.size > 25 * 1024 * 1024) {
      status.textContent = "Choose a PDF smaller than 25 MB.";
      return;
    }
    const button = form.querySelector("button");
    button.disabled = true;
    statement.disabled = true;
    const password = pdfPassword.value;
    pdfPassword.value = "";
    status.textContent = "Reading statement…";
    let task;
    try {
      const pdfjs = await import("/assets/pdfjs/pdf.mjs");
      pdfjs.GlobalWorkerOptions.workerSrc = "/assets/pdfjs/pdf.worker.mjs";
      task = pdfjs.getDocument({data: new Uint8Array(await file.arrayBuffer()), password,
        isEvalSupported:false, disableFontFace:true, useSystemFonts:false, enableXfa:false});
      const pdf = await task.promise;
      if (pdf.numPages > 100) throw Error("Choose a statement with 100 pages or fewer.");
      const items = [];
      for (let i=1; i<=pdf.numPages; i++) {
        if (!form.isConnected || !modal.open) return;
        const page = await pdf.getPage(i);
        items.push((await page.getTextContent()).items);
        page.cleanup();
      }
      const {transactions,skipped} = convertStatement(items);
      if (!form.isConnected || !modal.open) return;
      const csv = statementCSV(transactions);
      if (skipped) {
        download("bank-statement.csv", csv);
        status.textContent = skipped + " dated rows could not be read. Review the downloaded CSV before importing it.";
        return;
      }
      const imported = parseCSV(csv);
      change(data => { data.tx.push(...imported); });
      download("bank-statement.csv", csv);
      toast(imported.length + " transactions imported. CSV downloaded.");
    } catch (error) {
      status.textContent = error.name === "PasswordException"
        ? "Enter the correct PDF password and try again."
        : error.name === "InvalidPDFException" || error instanceof TypeError
          ? "Could not open this PDF. Check the file and try again." : error.message;
    } finally {
      if (task) await task.destroy().catch(() => {});
      statement.disabled = false;
      button.disabled = false;
    }
  };
}

if (typeof module === "object") module.exports = {convertStatement,statementCSV};
