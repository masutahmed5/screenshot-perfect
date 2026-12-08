export type GuideCategory = "functions" | "errors" | "how-to" | "compare";
export type ExcelVersion = "All Excel versions" | "Excel 365 / 2021+" | "Excel 2019+";

export interface PracticePrompt {
  difficulty: "Easy" | "Medium" | "Hard";
  prompt: string;
  initialCells: Record<string, string>;
  targetCell: string;
  /** Reference answer; any formula giving the same result is accepted. */
  expectedFormula: string;
  cols?: number;
  rows?: number;
}

export interface GuideSection { heading: string; paragraphs?: string[]; code?: string; steps?: string[] }
export interface RelatedRef { category: GuideCategory; slug: string; label: string }

export interface ExcelGuideItem {
  slug: string;
  category: GuideCategory;
  published: boolean;
  title: string;
  metaTitle: string;
  metaDescription: string;
  excelVersion: ExcelVersion;
  intro: string;
  targetLessonId?: string;
  fastAnswer?: string;
  syntax?: { formula: string; args: Array<{ name: string; description: string }> };
  sections?: GuideSection[];
  faqs?: Array<{ question: string; answer: string }>;
  related?: RelatedRef[];
  richContent?: {
    comparisonTable?: { headers: string[]; rows: string[][] };
    practicePrompts?: PracticePrompt[];
  };
}

export const CATEGORY_LABELS: Record<GuideCategory, string> = {
  functions: "Excel functions",
  errors: "Excel errors",
  "how-to": "How-to guides",
  compare: "Comparisons",
};

const fruit = { A1: "Product", B1: "Price", A2: "Apple", B2: "1.2", A3: "Pear", B3: "0.9", A4: "Mango", B4: "2.5", A5: "Kiwi", B5: "0.6" };

export const EXCEL_GUIDES: ExcelGuideItem[] = [
  {
    slug: "vlookup", category: "functions", published: true,
    title: "VLOOKUP function in Excel",
    metaTitle: "Excel VLOOKUP Formula: Syntax, Examples & Practice | Gridwise",
    metaDescription: "Learn the Excel VLOOKUP formula with clear syntax, worked examples, common mistakes and interactive practice you can solve in your browser.",
    excelVersion: "All Excel versions", targetLessonId: "L043",
    intro: "VLOOKUP searches the first column of a table for a value and returns a value from another column in the same row.",
    fastAnswer: "Use =VLOOKUP(lookup_value, table, column_number, FALSE). FALSE forces an exact match, which is what you want almost every time.",
    syntax: { formula: "=VLOOKUP(lookup_value, table_array, col_index_num, [range_lookup])", args: [
      { name: "lookup_value", description: "The value to find in the first column of the table." },
      { name: "table_array", description: "The range that holds the lookup column and the result column." },
      { name: "col_index_num", description: "Which column of the table to return, counting the first column as 1." },
      { name: "range_lookup", description: "FALSE for an exact match. TRUE (or blank) for an approximate match on sorted data." },
    ] },
    sections: [
      { heading: "Worked example", paragraphs: ["Prices sit in A2:B5. To get the price of the product typed in D2, look it up in the first column and return column 2."], code: "=VLOOKUP(D2, A2:B5, 2, FALSE)" },
      { heading: "Common mistakes", steps: ["Leaving out FALSE, so Excel returns a close match instead of #N/A.", "Counting columns from the sheet's column A instead of from the table's first column.", "Looking up a value that sits to the right of the result column. VLOOKUP only looks right; use XLOOKUP or INDEX/MATCH."] },
    ],
    richContent: {
      comparisonTable: { headers: ["Feature", "VLOOKUP", "XLOOKUP"], rows: [["Looks left", "No", "Yes"], ["Default match", "Approximate", "Exact"], ["Breaks when columns are inserted", "Yes", "No"], ["Available in", "All versions", "Excel 365 / 2021+"]] },
      practicePrompts: [
        { difficulty: "Easy", prompt: "In E2, return the price of the product in D2.", initialCells: { ...fruit, D1: "Find", D2: "Mango", E1: "Price" }, targetCell: "E2", expectedFormula: "=VLOOKUP(D2,A2:B5,2,FALSE)" },
        { difficulty: "Medium", prompt: "In E2, return the price of Pear multiplied by the quantity in D2.", initialCells: { ...fruit, D1: "Qty", D2: "4", E1: "Total" }, targetCell: "E2", expectedFormula: "=VLOOKUP(\"Pear\",A2:B5,2,FALSE)*D2" },
        { difficulty: "Hard", prompt: "In E2, show the price of D2, or \"Not found\" when the product is missing.", initialCells: { ...fruit, D1: "Find", D2: "Plum", E1: "Price" }, targetCell: "E2", expectedFormula: "=IFERROR(VLOOKUP(D2,A2:B5,2,FALSE),\"Not found\")" },
      ],
    },
    faqs: [
      { question: "Why does VLOOKUP return #N/A?", answer: "The lookup value was not found in the first column. Check for extra spaces, numbers stored as text, or a typo." },
      { question: "Should I use TRUE or FALSE?", answer: "Use FALSE for exact matches such as IDs and names. Use TRUE only for sorted ranges like tax bands or grade thresholds." },
    ],
    related: [{ category: "functions", slug: "xlookup", label: "XLOOKUP function" }, { category: "compare", slug: "vlookup-vs-xlookup", label: "VLOOKUP vs XLOOKUP" }, { category: "errors", slug: "n-a", label: "Fix the #N/A error" }],
  },
  {
    slug: "xlookup", category: "functions", published: true,
    title: "XLOOKUP function in Excel",
    metaTitle: "Excel XLOOKUP Formula: Syntax, Examples & Practice | Gridwise",
    metaDescription: "Learn the Excel XLOOKUP formula: exact matches by default, lookups to the left and built-in not-found text. Practice it in a real spreadsheet.",
    excelVersion: "Excel 365 / 2021+", targetLessonId: "L050",
    intro: "XLOOKUP finds a value in one range and returns the matching value from another range. It replaces VLOOKUP, HLOOKUP and most INDEX/MATCH formulas.",
    fastAnswer: "Use =XLOOKUP(lookup_value, lookup_range, return_range). It matches exactly by default and can look in any direction.",
    syntax: { formula: "=XLOOKUP(lookup_value, lookup_array, return_array, [if_not_found], [match_mode], [search_mode])", args: [
      { name: "lookup_value", description: "The value to search for." },
      { name: "lookup_array", description: "The single row or column to search." },
      { name: "return_array", description: "The row or column to return a value from." },
      { name: "if_not_found", description: "Optional text or value to show instead of #N/A." },
    ] },
    sections: [{ heading: "Worked example", paragraphs: ["Return the price of the product in D2 from the list in A2:B5."], code: "=XLOOKUP(D2, A2:A5, B2:B5)" }],
    richContent: { practicePrompts: [
      { difficulty: "Easy", prompt: "In E2, return the price of the product in D2.", initialCells: { ...fruit, D1: "Find", D2: "Kiwi", E1: "Price" }, targetCell: "E2", expectedFormula: "=XLOOKUP(D2,A2:A5,B2:B5)" },
      { difficulty: "Medium", prompt: "In E2, return the product whose price is in D2 (look to the left).", initialCells: { ...fruit, D1: "Price", D2: "0.9", E1: "Product" }, targetCell: "E2", expectedFormula: "=XLOOKUP(D2,B2:B5,A2:A5)" },
    ] },
    faqs: [{ question: "Is XLOOKUP available in my Excel?", answer: "XLOOKUP works in Microsoft 365, Excel 2021 and later, and Excel for the web. Older versions show #NAME?." }],
    related: [{ category: "functions", slug: "vlookup", label: "VLOOKUP function" }, { category: "compare", slug: "vlookup-vs-xlookup", label: "VLOOKUP vs XLOOKUP" }, { category: "functions", slug: "filter", label: "FILTER function" }],
  },
  {
    slug: "sumifs", category: "functions", published: true,
    title: "SUMIFS function in Excel",
    metaTitle: "Excel SUMIFS Formula: Multiple Criteria Sums & Practice | Gridwise",
    metaDescription: "Add up values that match one or more conditions with the Excel SUMIFS formula. Syntax, examples, common mistakes and interactive practice.",
    excelVersion: "All Excel versions", targetLessonId: "L082",
    intro: "SUMIFS adds the numbers in a range that meet every condition you give it.",
    fastAnswer: "Use =SUMIFS(sum_range, criteria_range1, criteria1, ...). The range to add always comes first.",
    syntax: { formula: "=SUMIFS(sum_range, criteria_range1, criteria1, [criteria_range2, criteria2], ...)", args: [
      { name: "sum_range", description: "The cells to add." },
      { name: "criteria_range1", description: "The cells to test against the first condition." },
      { name: "criteria1", description: "The condition, such as \"Apple\", \">100\" or a cell reference." },
    ] },
    sections: [{ heading: "Worked example", paragraphs: ["Add every sale of Apple in the North region."], code: "=SUMIFS(C2:C9, A2:A9, \"Apple\", B2:B9, \"North\")" }],
    richContent: { practicePrompts: [
      { difficulty: "Easy", prompt: "In E2, add the units sold for Apple.", initialCells: { A1: "Product", B1: "Region", C1: "Units", A2: "Apple", B2: "North", C2: "10", A3: "Pear", B3: "North", C3: "4", A4: "Apple", B4: "South", C4: "7", A5: "Apple", B5: "North", C5: "3", E1: "Apple units" }, targetCell: "E2", expectedFormula: "=SUMIFS(C2:C5,A2:A5,\"Apple\")" },
      { difficulty: "Hard", prompt: "In E2, add Apple units sold in the North region only.", initialCells: { A1: "Product", B1: "Region", C1: "Units", A2: "Apple", B2: "North", C2: "10", A3: "Pear", B3: "North", C3: "4", A4: "Apple", B4: "South", C4: "7", A5: "Apple", B5: "North", C5: "3", E1: "North apples" }, targetCell: "E2", expectedFormula: "=SUMIFS(C2:C5,A2:A5,\"Apple\",B2:B5,\"North\")" },
    ] },
    faqs: [{ question: "What is the difference between SUMIF and SUMIFS?", answer: "SUMIF takes one condition and puts the sum range last. SUMIFS takes many conditions and puts the sum range first." }],
    related: [{ category: "functions", slug: "iferror", label: "IFERROR function" }, { category: "functions", slug: "filter", label: "FILTER function" }],
  },
  {
    slug: "iferror", category: "functions", published: true,
    title: "IFERROR function in Excel",
    metaTitle: "Excel IFERROR Formula: Hide and Replace Errors | Gridwise",
    metaDescription: "Use the Excel IFERROR formula to replace #N/A, #DIV/0! and other errors with a friendly value. Examples and interactive practice.",
    excelVersion: "All Excel versions", targetLessonId: "L092",
    intro: "IFERROR returns your formula's result, or a value you choose when the formula produces an error.",
    fastAnswer: "Wrap the formula: =IFERROR(your_formula, \"text to show instead\").",
    syntax: { formula: "=IFERROR(value, value_if_error)", args: [{ name: "value", description: "The formula to check." }, { name: "value_if_error", description: "What to show when it returns any error." }] },
    sections: [{ heading: "Use it carefully", paragraphs: ["IFERROR hides every error, including real mistakes like a mistyped range. Fix the formula first, then wrap it."] }],
    richContent: { practicePrompts: [
      { difficulty: "Easy", prompt: "In C2, divide A2 by B2, showing 0 instead of an error.", initialCells: { A1: "Sales", B1: "Visits", C1: "Rate", A2: "50", B2: "0" }, targetCell: "C2", expectedFormula: "=IFERROR(A2/B2,0)" },
    ] },
    faqs: [{ question: "Does IFERROR slow down my workbook?", answer: "Not noticeably in normal sheets. It does hide mistakes, so use it only where an error is expected." }],
    related: [{ category: "errors", slug: "n-a", label: "Fix the #N/A error" }, { category: "functions", slug: "vlookup", label: "VLOOKUP function" }],
  },
  {
    slug: "filter", category: "functions", published: false,
    title: "FILTER function in Excel",
    metaTitle: "Excel FILTER Formula | Gridwise",
    metaDescription: "Return only the rows that match your criteria with the Excel FILTER function.",
    excelVersion: "Excel 365 / 2021+", intro: "Draft.",
  },
  {
    slug: "n-a", category: "errors", published: true,
    title: "How to fix the #N/A error in Excel",
    metaTitle: "Excel #N/A Error: Causes and How to Fix It | Gridwise",
    metaDescription: "Why Excel shows #N/A in VLOOKUP, XLOOKUP and MATCH formulas, and the quickest fixes for each cause. Practice the fix in your browser.",
    excelVersion: "All Excel versions", targetLessonId: "L092",
    intro: "#N/A means \"not available\": a lookup formula could not find the value you asked for.",
    fastAnswer: "Check the lookup value matches the data exactly (spaces, text vs numbers), make sure the lookup range is correct, then wrap with IFERROR if a missing value is expected.",
    sections: [{ heading: "Common causes", steps: ["Extra spaces in the data. Clean them with TRIM.", "Numbers stored as text in one list and as numbers in the other.", "The lookup range does not include the value.", "VLOOKUP used with TRUE on unsorted data."] }],
    richContent: { practicePrompts: [
      { difficulty: "Medium", prompt: "In E2, look up D2's price but show \"Missing\" instead of #N/A.", initialCells: { ...fruit, D1: "Find", D2: "Lime", E1: "Price" }, targetCell: "E2", expectedFormula: "=IFERROR(VLOOKUP(D2,A2:B5,2,FALSE),\"Missing\")" },
    ] },
    faqs: [{ question: "Should I hide #N/A?", answer: "Only when a missing match is expected. Otherwise, the error is telling you something about your data." }],
    related: [{ category: "functions", slug: "iferror", label: "IFERROR function" }, { category: "how-to", slug: "numbers-stored-as-text", label: "Fix numbers stored as text" }, { category: "errors", slug: "spill", label: "Fix the #SPILL! error" }],
  },
  {
    slug: "spill", category: "errors", published: true,
    title: "How to fix the #SPILL! error in Excel",
    metaTitle: "Excel #SPILL! Error: What It Means and How to Fix It | Gridwise",
    metaDescription: "Excel shows #SPILL! when a dynamic array formula has no room to spill. Learn the causes and the fix for each one.",
    excelVersion: "Excel 365 / 2021+", targetLessonId: "L092",
    intro: "#SPILL! appears when a formula that returns several results cannot write them into the cells next to it.",
    fastAnswer: "Click the error cell, select the dashed spill area, and clear anything typed inside it. Excel then fills the results automatically.",
    sections: [{ heading: "Common causes", steps: ["Something is already typed in the spill range. Delete it.", "The spill range overlaps merged cells. Unmerge them.", "The formula is inside an Excel Table. Move it outside the table.", "The result is too big for the sheet, such as a whole-column reference."] }],
    faqs: [{ question: "Why didn't older Excel show #SPILL!?", answer: "Only Excel 365 and 2021+ have dynamic arrays. Older versions return a single value instead." }],
    related: [{ category: "functions", slug: "filter", label: "FILTER function" }, { category: "errors", slug: "n-a", label: "Fix the #N/A error" }],
  },
  {
    slug: "numbers-stored-as-text", category: "how-to", published: true,
    title: "How to fix numbers stored as text in Excel",
    metaTitle: "Fix Numbers Stored as Text in Excel (4 Quick Ways) | Gridwise",
    metaDescription: "Numbers stored as text break sums and lookups. Learn four quick ways to convert them to real numbers, then practice in a live spreadsheet.",
    excelVersion: "All Excel versions", targetLessonId: "L093",
    intro: "Numbers imported from other systems are often stored as text. They line up on the left, show a green triangle, and are ignored by SUM.",
    fastAnswer: "Select the cells, click the warning icon and choose Convert to Number. In a formula, use =VALUE(A2) or multiply by 1.",
    sections: [{ heading: "Four ways to convert", steps: ["Warning icon → Convert to Number.", "Data → Text to Columns → Finish.", "Formula: =VALUE(A2).", "Paste Special → Multiply by a cell containing 1."] }],
    richContent: { practicePrompts: [
      { difficulty: "Easy", prompt: "In B2, convert the text in A2 to a real number.", initialCells: { A1: "Imported", B1: "Number", A2: "250 " }, targetCell: "B2", expectedFormula: "=VALUE(A2)" },
    ] },
    faqs: [{ question: "Why does SUM return 0?", answer: "SUM skips text. If every value is a number stored as text, the total is 0." }],
    related: [{ category: "how-to", slug: "remove-duplicates", label: "Remove duplicates" }, { category: "errors", slug: "n-a", label: "Fix the #N/A error" }],
  },
  {
    slug: "remove-duplicates", category: "how-to", published: true,
    title: "How to remove duplicates in Excel",
    metaTitle: "How to Remove Duplicates in Excel (Step by Step) | Gridwise",
    metaDescription: "Remove duplicate rows in Excel with the built-in tool, or count them first with COUNTIF. Clear steps and practice.",
    excelVersion: "All Excel versions", targetLessonId: "L094",
    intro: "Duplicate rows inflate totals and counts. Excel can remove them in a few clicks.",
    fastAnswer: "Select the data, go to Data → Remove Duplicates, choose the columns to compare and click OK.",
    sections: [{ heading: "Steps", steps: ["Select any cell in your data.", "Open Data → Remove Duplicates.", "Tick the columns that define a duplicate.", "Click OK. Excel reports how many rows it removed."] }, { heading: "Check before you delete", paragraphs: ["Count how often a value appears with COUNTIF. Any result above 1 is a duplicate."], code: "=COUNTIF(A:A, A2)" }],
    richContent: { practicePrompts: [
      { difficulty: "Easy", prompt: "In C2, count how many times A2 appears in A2:A6.", initialCells: { A1: "Email", A2: "ana@x.com", A3: "ben@x.com", A4: "ana@x.com", A5: "cy@x.com", A6: "ana@x.com", C1: "Count" }, targetCell: "C2", expectedFormula: "=COUNTIF(A2:A6,A2)" },
    ] },
    faqs: [{ question: "Can I undo Remove Duplicates?", answer: "Yes, press Ctrl+Z straight away. Keep a copy of the original data for anything important." }],
    related: [{ category: "how-to", slug: "numbers-stored-as-text", label: "Fix numbers stored as text" }],
  },
  {
    slug: "vlookup-vs-xlookup", category: "compare", published: true,
    title: "VLOOKUP vs XLOOKUP: which should you use?",
    metaTitle: "VLOOKUP vs XLOOKUP in Excel: Differences & When to Use Each | Gridwise",
    metaDescription: "Compare VLOOKUP and XLOOKUP side by side: direction, default match, error handling and version support. Then practice both.",
    excelVersion: "All Excel versions", targetLessonId: "L050",
    intro: "Both functions find a value and return a matching one. XLOOKUP is newer, safer and more flexible; VLOOKUP works everywhere.",
    fastAnswer: "Use XLOOKUP if everyone opening the file has Excel 365 or 2021+. Use VLOOKUP when the file must work in older versions.",
    richContent: {
      comparisonTable: { headers: ["", "VLOOKUP", "XLOOKUP"], rows: [["Looks left", "No", "Yes"], ["Default match", "Approximate", "Exact"], ["Not-found text", "Needs IFERROR", "Built in"], ["Column insert safe", "No", "Yes"], ["Versions", "All", "365 / 2021+"]] },
      practicePrompts: [
        { difficulty: "Easy", prompt: "In E2, return D2's price using either function.", initialCells: { ...fruit, D1: "Find", D2: "Apple", E1: "Price" }, targetCell: "E2", expectedFormula: "=XLOOKUP(D2,A2:A5,B2:B5)" },
      ],
    },
    faqs: [{ question: "Is VLOOKUP being removed?", answer: "No. VLOOKUP remains fully supported for compatibility." }],
    related: [{ category: "functions", slug: "vlookup", label: "VLOOKUP function" }, { category: "functions", slug: "xlookup", label: "XLOOKUP function" }],
  },
];

export const SITE_URL = "https://gridwise-formula-playground.lovable.app";

export function guidePath(category: GuideCategory, slug: string) {
  return `/excel/${category}/${slug}`;
}
export function publishedGuides(category?: GuideCategory) {
  return EXCEL_GUIDES.filter((g) => g.published && (!category || g.category === category));
}
/** Only published guides resolve; drafts behave as not found. */
export function getPublishedGuide(category: GuideCategory, slug: string) {
  return EXCEL_GUIDES.find((g) => g.published && g.category === category && g.slug === slug);
}
export function isPublished(category: GuideCategory, slug: string) {
  return Boolean(getPublishedGuide(category, slug));
}
