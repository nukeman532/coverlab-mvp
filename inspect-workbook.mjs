import { FileBlob, SpreadsheetFile } from "@oai/artifact-tool";

const workbookPath = "C:/Users/Buhanka_532/Downloads/МагоЛего_отчет_по_проекту.xlsx";

const input = await FileBlob.load(workbookPath);
const workbook = await SpreadsheetFile.importXlsx(input);

const summary = await workbook.inspect({
  kind: "workbook,sheet,table,region",
  maxChars: 12000,
  tableMaxRows: 12,
  tableMaxCols: 20,
  tableMaxCellChars: 120,
});

console.log(summary.ndjson);

const formulas = await workbook.inspect({
  kind: "formula",
  range: "Задание 1!A1:Q2",
  maxChars: 4000,
  options: { maxResults: 50 },
});

console.log(formulas.ndjson);
