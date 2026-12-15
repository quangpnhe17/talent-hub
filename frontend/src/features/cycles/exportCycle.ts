export function exportCycle(name: string, rows: string[][]) {
  const csv = rows
    .map((row) =>
      row.map((value) => '"' + value.replace(/^[=+@\-\t\r]/, "'$&").replaceAll('"', '""') + '"').join(','),
    )
    .join('\r\n');
  const link = document.createElement('a');
  link.href = URL.createObjectURL(new Blob(['\uFEFF', csv], { type: 'text/csv;charset=utf-8' }));
  link.download = name + '.csv';
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 1000);
}
