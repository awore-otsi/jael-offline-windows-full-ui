import acceptanceSource from "./source-acceptance.csv?raw";
import multimodalSource from "./source-multimodal.csv?raw";
import operationsSource from "./source-operations.csv?raw";
import permissionsSource from "./source-permissions.csv?raw";

export type CsvRecord = Record<string, string>;

export function parseCsv(input: string): CsvRecord[] {
	const text = input.replace(/^\uFEFF/, "");
	const rows: string[][] = [];
	let row: string[] = [];
	let field = "";
	let quoted = false;

	for (let index = 0; index < text.length; index += 1) {
		const char = text[index];
		if (quoted) {
			if (char === '"' && text[index + 1] === '"') {
				field += '"';
				index += 1;
			} else if (char === '"') {
				quoted = false;
			} else {
				field += char;
			}
		} else if (char === '"') {
			quoted = true;
		} else if (char === ",") {
			row.push(field);
			field = "";
		} else if (char === "\n") {
			row.push(field.replace(/\r$/, ""));
			rows.push(row);
			row = [];
			field = "";
		} else {
			field += char;
		}
	}

	if (field.length > 0 || row.length > 0) {
		row.push(field.replace(/\r$/, ""));
		rows.push(row);
	}

	const [headers, ...records] = rows;
	if (!headers) return [];
	return records
		.filter((values) => values.some((value) => value.trim().length > 0))
		.map((values) =>
			Object.fromEntries(
				headers.map((header, index) => [
					header.trim(),
					(values[index] ?? "").trim(),
				]),
			),
		);
}

export const operationCatalog = parseCsv(operationsSource).map((row) => ({
	id: `${row.Source ?? "P3"}-${row["MD line"] ?? ""}`,
	group: row.Group ?? "Unsorted",
	name: row["Logical name"] ?? "Unnamed operation",
	binding: row["Proposed Tauri binding"] ?? "",
	treatment: row.Treatment ?? "",
	service: row.Service ?? "",
	request: row["Request indication"] ?? "",
	result: row["Result indication"] ?? "",
	guard: row["Primary guard"] ?? "",
	contract: row.Contract ?? "",
	negativeTest: row["Negative test"] ?? "",
	disposition: row.Disposition ?? "",
	sourceLine: row["MD line"] ?? "",
}));

export const permissionCatalog = parseCsv(permissionsSource);
export const acceptanceCatalog = parseCsv(acceptanceSource);
export const multimodalCatalog = parseCsv(multimodalSource);
