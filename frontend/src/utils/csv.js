// Prevent spreadsheet formula injection when user-controlled fields are exported.
export function csvCell(value) {
    let text = String(value ?? '');
    if (/^[\s\uFEFF]*[=+\-@]|^[\t\r\n]/u.test(text)) {
        text = "'" + text;
    }
    return '"' + text.replaceAll('"', '""') + '"';
}
export function serializeCsv(rows) {
    return '\uFEFF' + rows.map(row => row.map(csvCell).join(',')).join('\r\n');
}
export function csv(name, rows) {
    const url = URL.createObjectURL(new Blob([serializeCsv(rows)], { type: 'text/csv;charset=utf-8' }));
    const link = document.createElement('a');
    link.href = url;
    link.download = name + '.csv';
    document.body.append(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
}
