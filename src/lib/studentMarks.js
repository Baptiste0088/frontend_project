import { AlignmentType, Document, Packer, Paragraph, Table, TableCell, TableRow, TextRun, WidthType } from 'docx';
import { strFromU8, unzipSync } from 'fflate';

const students = [
  { name: 'Aline', marks: [12, 15, 18] },
  { name: 'Eric', marks: [16, 13, 11] },
  { name: 'Diane', marks: [14, 17, 19] },
];
const columns = ['Student', 'Maths', 'English', 'ICT', 'Total'];
const wordNamespace = 'http://schemas.openxmlformats.org/wordprocessingml/2006/main';
const title = 'Student marks';
const targetSize = 24;

export const marksExerciseSteps = [
  `Select the “${title}” title and set its font color to Red (#FF0000).`,
  `Select the whole title and change its font size to ${targetSize} pt.`,
  ...students.map(({ name }) => `In the Total cell for ${name}, type the sum of the three subject marks.`),
];

export function createMarksExercise() {
  function row(values, header = false) {
    return new TableRow({
      children: values.map((value, index) => new TableCell({
        shading: { fill: header ? '18465B' : index === columns.length - 1 ? 'E2F6F2' : 'FFFFFF' },
        children: [new Paragraph({
          alignment: index ? AlignmentType.CENTER : AlignmentType.LEFT,
          children: [new TextRun({ text: String(value), bold: header, color: header ? 'FFFFFF' : '173B4B', size: 23 })],
        })],
      })),
    });
  }
  const document = new Document({
    title, creator: 'Global Coding Academy',
    sections: [{ children: [
      new Paragraph({ spacing: { after: 140 }, children: [new TextRun({ text: title, bold: true, size: 42, color: '18465B' })] }),
      new Paragraph({ spacing: { after: 100 }, text: `1. Select the whole “${title}” title above. On the Home tab, set its font color to Red (#FF0000) and its font size to ${targetSize} pt.` }),
      new Paragraph({ spacing: { after: 240 }, text: '2. Add each student’s three subject marks. Type the sum in the shaded Total cell, then choose Submit for marking.' }),
      new Table({
        width: { size: 100, type: WidthType.PERCENTAGE },
        columnWidths: [2000, 1600, 1600, 1600, 1600],
        margins: { top: 120, bottom: 120, left: 120, right: 120 },
        rows: [row(columns, true), ...students.map(student => row([student.name, ...student.marks, '']))],
      }),
    ] }],
  });
  return Packer.toBlob(document);
}

function tableRows(table) {
  return [...table.children].filter(el => el.localName === 'tr').map(row =>
    [...row.children].filter(el => el.localName === 'tc').map(cell =>
      [...cell.getElementsByTagNameNS(wordNamespace, 'p')].map(p =>
        [...p.getElementsByTagNameNS(wordNamespace, 't')].map(t => t.textContent).join('')
      ).join(' ').trim()
    )
  );
}

function gradeTitle(doc) {
  const body = doc.getElementsByTagNameNS(wordNamespace, 'body')[0];
  const heading = [...(body?.children || [])].find(el =>
    el.localName === 'p' && el.getElementsByTagNameNS(wordNamespace, 't').length
  );
  const text = node => [...node.getElementsByTagNameNS(wordNamespace, 't')].map(t => t.textContent).join('');
  const runs = heading && text(heading).trim().replace(/\s+/g, ' ').toLowerCase() === title.toLowerCase()
    ? [...heading.getElementsByTagNameNS(wordNamespace, 'r')].filter(run => text(run).trim())
    : [];
  function styledThroughout(property, expected) {
    return runs.length > 0 && runs.every(run => {
      const properties = [...run.children].find(el => el.localName === 'rPr');
      const setting = properties && [...properties.children].find(el => el.localName === property);
      return setting?.getAttributeNS(wordNamespace, 'val')?.toUpperCase() === expected;
    });
  }
  const red = styledThroughout('color', 'FF0000');
  const sized = styledThroughout('sz', String(targetSize * 2)); // DOCX stores font sizes in half-points.
  return [
    { name: 'Title color', correct: red, feedback: red ? 'Correct' : 'Set the whole title to Red (#FF0000)' },
    { name: 'Title size', correct: sized, feedback: sized ? 'Correct' : `Set the whole title to ${targetSize} pt` },
  ];
}

export function gradeMarksExercise(buffer) {
  const path = 'word/document.xml';
  const xml = unzipSync(new Uint8Array(buffer), { filter: entry => entry.name === path })[path];
  if (!xml) throw new Error('The document could not be read.');
  const doc = new DOMParser().parseFromString(strFromU8(xml), 'application/xml');
  if (doc.querySelector('parsererror')) throw new Error('The document could not be read.');
  const tables = [...doc.getElementsByTagNameNS(wordNamespace, 'tbl')].map(tableRows);
  const rows = tables.find(([header]) => header && columns.every((label, i) => header[i]?.toLowerCase() === label.toLowerCase()));
  function numeric(text) {
    return /^\d+(\.\d+)?$/.test(text) ? Number(text) : NaN;
  }
  const totals = students.map(({ name, marks }) => {
    const matches = rows?.slice(1).filter(row => row[0]?.toLowerCase() === name.toLowerCase()) || [];
    let feedback = 'Restore the marks table and its headings';
    if (rows) {
      if (matches.length !== 1) feedback = 'Use one row with this student’s name';
      else {
        const [, ...cells] = matches[0];
        const total = cells[marks.length];
        if (!marks.every((mark, i) => numeric(cells[i]) === mark)) feedback = 'Restore the given subject marks';
        else if (!total) feedback = 'Enter a total';
        else if (numeric(total) !== marks.reduce((sum, mark) => sum + mark, 0)) feedback = 'Check the sum';
        else return { name, correct: true, feedback: 'Correct' };
      }
    }
    return { name, correct: false, feedback };
  });
  return [...gradeTitle(doc), ...totals];
}
