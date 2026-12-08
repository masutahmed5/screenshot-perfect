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

export interface RelatedRef { category: GuideCategory; slug: string; label: string }
export interface GuideTable { caption?: string; range?: string; headers: string[]; rows: string[][] }
export interface GuideSubsection { heading: string; paragraphs?: string[]; bullets?: string[]; code?: string; seeAlso?: RelatedRef[] }
export interface GuideSection {
  heading: string; paragraphs?: string[]; code?: string; steps?: string[];
  /** Rich-layout extras (optional; basic guides ignore them). */
  id?: string; eyebrow?: string; codeCaption?: string;
  table?: GuideTable; tables?: GuideTable[];
  callout?: { tone: "tip" | "warning"; text: string };
  subsections?: GuideSubsection[]; bullets?: string[]; seeAlso?: RelatedRef[];
  result?: string;
}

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
  /** "rich" renders the magazine-style layout with contents rail, callouts and tables. */
  layout?: "rich";
  h1?: string;
  alternative?: RelatedRef;
  cta?: { label: string; lessonId: string; trackId?: string; trackLabel?: string };
  keepLearning?: RelatedRef[];
  richContent?: {
    comparisonTable?: { headers: string[]; rows: string[][] };
    practicePrompts?: PracticePrompt[];
    comparisonTitle?: string;
    comparisonIntro?: string[];
    comparisonLinks?: RelatedRef[];
  };
}

export const CATEGORY_LABELS: Record<GuideCategory, string> = {
  functions: "Excel functions",
  errors: "Excel errors",
  "how-to": "How-to guides",
  compare: "Comparisons",
};

const fruit = { A1: "Product", B1: "Price", A2: "Apple", B2: "1.2", A3: "Pear", B3: "0.9", A4: "Mango", B4: "2.5", A5: "Kiwi", B5: "0.6" };

const vlookupPrices = { A1: "Product ID", B1: "Price", F1: "Product ID", G1: "Price", F2: "P-101", G2: "4.5", F3: "P-102", G3: "12", F4: "P-103", G4: "7.25", F5: "P-104", G5: "19.99", F6: "P-105", G6: "3.1", F7: "P-106", G7: "8.75", F8: "P-107", G8: "15" };

export const EXCEL_GUIDES: ExcelGuideItem[] = [
  {
    slug: "vlookup", category: "functions", published: true, layout: "rich",
    title: "VLOOKUP function in Excel",
    h1: "VLOOKUP in Excel: Syntax, Examples & Practice",
    metaTitle: "VLOOKUP in Excel: Syntax, Examples & Practice | Gridwise",
    metaDescription: "Learn how to use VLOOKUP in Excel with clear syntax, step-by-step examples, and fixes for common errors. Try free interactive practice problems.",
    excelVersion: "All Excel versions", targetLessonId: "L043",
    intro: "VLOOKUP searches the first column of a table for a value and returns a value from another column in the same row.",
    fastAnswer: "The syntax is =VLOOKUP(lookup_value, table_array, col_index_num, [range_lookup]). Use FALSE as the last argument to get an exact match.",
    alternative: { category: "functions", slug: "xlookup", label: "XLOOKUP function" },
    syntax: { formula: "=VLOOKUP(lookup_value, table_array, col_index_num, [range_lookup])", args: [
      { name: "lookup_value", description: "The value you are searching for" },
      { name: "table_array", description: "The range to search. The lookup column must be the first column" },
      { name: "col_index_num", description: "Which column of the range to return, counted from the left (1 is the first column)" },
      { name: "range_lookup", description: "FALSE for an exact match, TRUE for an approximate match" },
    ] },
    sections: [
      { id: "what-is-vlookup", eyebrow: "The basics", heading: "What is VLOOKUP?", paragraphs: [
        "The V stands for vertical. VLOOKUP scans down the leftmost column of a range until it finds your value, then moves across that row and hands back the cell you asked for. It is the classic way to pull a price, name, category, or rate out of a reference table without searching by hand.",
      ], bullets: ["Look up a product price from a product ID", "Find an employee's department from their ID", "Turn a score into a grade band"] },
      { id: "syntax", eyebrow: "Syntax", heading: "VLOOKUP syntax explained", code: "=VLOOKUP(lookup_value, table_array, col_index_num, [range_lookup])",
        table: { headers: ["Argument", "What it does", "Example"], rows: [
          ["lookup_value", "The value you are searching for", "A2"],
          ["table_array", "The range to search. The lookup column must be the first column", "$F$2:$G$8"],
          ["col_index_num", "Which column of the range to return, counted from the left (1 is the first column)", "2"],
          ["range_lookup", "FALSE for an exact match, TRUE for an approximate match", "FALSE"],
        ] },
        callout: { tone: "tip", text: "If you leave out the last argument, Excel uses TRUE (approximate match). For most everyday lookups you want FALSE, so type it every time." } },
      { id: "example", eyebrow: "Worked example", heading: "VLOOKUP example: step by step", paragraphs: [
        "Say you have product IDs in column A and a price list in columns F and G. The price list sits in F2:G8. In cell B2, where A2 holds P-103, enter:",
      ], code: "=VLOOKUP(A2,$F$2:$G$8,2,FALSE)", codeCaption: "Entered in B2",
        steps: ["A2 is the product ID to find.", "$F$2:$G$8 is the price list. The first column (F) holds the IDs Excel searches.", "2 tells Excel to return the value from the second column of that range, which is the price.", "FALSE requires an exact match."],
        result: "7.25",
        table: { caption: "Price list", range: "F2:G8", headers: ["Product ID", "Price"], rows: [["P-101", "4.50"], ["P-102", "12.00"], ["P-103", "7.25"], ["P-104", "19.99"], ["P-105", "3.10"], ["P-106", "8.75"], ["P-107", "15.00"]] },
        seeAlso: [{ category: "how-to", slug: "relative-vs-absolute-references", label: "Relative vs absolute references" }] ,
      },
      { id: "fill-down", heading: "Fill it down", paragraphs: ["Now fill the formula down column B. The dollar signs lock the price list so the range does not shift as the formula moves, while A2 changes to A3, A4, and so on."] },
      { id: "match-types", eyebrow: "Match types", heading: "VLOOKUP exact match vs approximate match", subsections: [
        { heading: "Exact match (FALSE)", paragraphs: ["Use FALSE when each value should appear once and you need the precise row: product IDs, employee numbers, names, codes. If Excel cannot find the value, it returns #N/A, which is what you want. It tells you the lookup failed instead of guessing."] },
        { heading: "Approximate match (TRUE)", paragraphs: ["Use TRUE when you are matching a number to a band or tier: grades, tax brackets, commission rates, shipping weights. Excel finds the largest value that is less than or equal to your lookup value.", "With this table in E2:F6, the formula below returns B, because 85 falls between 80 and 90."], code: "=VLOOKUP(85,$E$2:$F$6,2,TRUE)" },
      ],
        table: { caption: "Grade bands", range: "E2:F6", headers: ["Score (min)", "Grade"], rows: [["0", "F"], ["60", "D"], ["70", "C"], ["80", "B"], ["90", "A"]] },
        callout: { tone: "warning", text: "Approximate match only works when the first column is sorted in ascending order. On unsorted data, VLOOKUP can return a wrong answer with no error at all." },
        seeAlso: [{ category: "how-to", slug: "vlookup-approximate-match", label: "VLOOKUP approximate match" }] },
      { id: "another-sheet", eyebrow: "Beyond one sheet", heading: "VLOOKUP from another sheet or workbook", subsections: [
        { heading: "Another sheet", paragraphs: ["Put the sheet name and an exclamation mark before the range:"], code: "=VLOOKUP(A2,Prices!$A$2:$B$100,2,FALSE)" },
        { heading: "Another workbook", paragraphs: ["Include the file name in square brackets:"], code: "=VLOOKUP(A2,'[Prices.xlsx]Sheet1'!$A$2:$B$100,2,FALSE)" },
      ], paragraphs: ["The easiest way to build either one is to start typing the formula, then click the other sheet and drag across the range."],
        seeAlso: [{ category: "how-to", slug: "vlookup-from-another-sheet", label: "VLOOKUP from another sheet" }] },
      { id: "errors", eyebrow: "Troubleshooting", heading: "Common VLOOKUP errors and how to fix them", subsections: [
        { heading: "#N/A", paragraphs: ["Excel could not find the lookup value in the first column. The usual causes:"], bullets: ["The value really is not in the list.", "A stray space at the end of the value. Wrap the lookup value in TRIM.", "Numbers stored as text on one side and real numbers on the other.", "The lookup column is not the first column of table_array."], code: "=VLOOKUP(TRIM(A2),$F$2:$G$8,2,FALSE)",
          seeAlso: [{ category: "how-to", slug: "numbers-stored-as-text", label: "Numbers stored as text" }, { category: "errors", slug: "n-a", label: "Fix the #N/A error" }] },
        { heading: "#REF!", paragraphs: ["Your col_index_num is larger than the number of columns in table_array. A range of F2:G8 has two columns, so a column index of 3 returns #REF!. Widen the range or lower the number."], seeAlso: [{ category: "errors", slug: "ref", label: "#REF! error" }] },
        { heading: "#VALUE!", paragraphs: ["The col_index_num is less than 1 or is not a number, or the lookup value is longer than 255 characters."], seeAlso: [{ category: "errors", slug: "value", label: "#VALUE! error" }] },
        { heading: "#NAME?", paragraphs: ["Usually a typo in the function name, such as VLOKUP."], seeAlso: [{ category: "errors", slug: "name", label: "#NAME? error" }] },
        { heading: "A wrong result with no error", paragraphs: ["This is the most dangerous case. It almost always means the last argument was left out or set to TRUE on unsorted data. Add FALSE."] },
      ], paragraphs: ["To hide errors on purpose, wrap the formula in IFERROR or, better, IFNA, which only catches #N/A:"], code: "=IFNA(VLOOKUP(A2,$F$2:$G$8,2,FALSE),\"Not found\")",
        seeAlso: [{ category: "functions", slug: "iferror", label: "IFERROR function" }] },
      { id: "limitations", eyebrow: "Know the limits", heading: "VLOOKUP limitations", paragraphs: ["VLOOKUP is useful, but it has limits you should know about:"], bullets: [
        "It cannot look left. The lookup column must be the leftmost column of the range.",
        "Column numbers are hard-coded. If someone inserts a column in your table, 2 may now point to the wrong column.",
        "It returns only the first match. If the lookup value appears more than once, you only get the first row.",
        "The default is approximate match. Forgetting the last argument can quietly give wrong answers.",
        "It can be slow on very large datasets, especially with many lookups on unsorted data.",
      ], callout: { tone: "tip", text: "XLOOKUP and INDEX MATCH fix the first, second, and fourth of these." } },
    ],
    richContent: {
      comparisonTitle: "VLOOKUP vs XLOOKUP vs INDEX MATCH",
      comparisonIntro: ["If you and everyone you share files with has Excel 365 or 2021, XLOOKUP is usually the better choice. If you need to work in older versions, INDEX MATCH is the sturdier option. VLOOKUP remains the most common formula you will meet in real workbooks, so it is worth knowing well."],
      comparisonLinks: [{ category: "compare", slug: "vlookup-vs-xlookup", label: "VLOOKUP vs XLOOKUP" }, { category: "compare", slug: "xlookup-vs-index-match", label: "XLOOKUP vs INDEX MATCH" }],
      comparisonTable: { headers: ["", "VLOOKUP", "XLOOKUP", "INDEX MATCH"], rows: [["Looks left", "No", "Yes", "Yes"], ["Safe when columns are inserted", "No", "Yes", "Yes"], ["Default match", "Approximate", "Exact", "Exact (with 0)"], ["Excel versions", "All", "365 and 2021+", "All"]] },
      practicePrompts: [
        { difficulty: "Easy", prompt: "Column A holds product IDs and F2:G8 holds the price list. Write the formula in B2 that returns the price for the ID in A2.", initialCells: { ...vlookupPrices, A2: "P-103" }, targetCell: "B2", expectedFormula: "=VLOOKUP(A2,$F$2:$G$8,2,FALSE)", cols: 7, rows: 8 },
        { difficulty: "Medium", prompt: "The ID in A2 has a trailing space. Fix the lookup in B2 so it still finds its price.", initialCells: { ...vlookupPrices, A2: "P-105 " }, targetCell: "B2", expectedFormula: "=VLOOKUP(TRIM(A2),$F$2:$G$8,2,FALSE)", cols: 7, rows: 8 },
        { difficulty: "Hard", prompt: "In B2, return \"Not listed\" when the ID in A2 is missing instead of an error.", initialCells: { ...vlookupPrices, A2: "P-999" }, targetCell: "B2", expectedFormula: "=IFNA(VLOOKUP(A2,$F$2:$G$8,2,FALSE),\"Not listed\")", cols: 7, rows: 8 },
      ],
    },
    cta: { label: "Unlock all VLOOKUP practice problems", lessonId: "L043", trackId: "05", trackLabel: "Browse all Module 05 lookup lessons" },
    faqs: [
      { question: "What does VLOOKUP stand for?", answer: "Vertical lookup. It searches down a column, as opposed to HLOOKUP, which searches across a row." },
      { question: "Why does VLOOKUP return #N/A?", answer: "Excel could not find your value in the first column of the range. Check for extra spaces, numbers stored as text, a typo, or a lookup value that sits to the right of the return column. Using FALSE for an exact match makes the cause easier to spot." },
      { question: "Can VLOOKUP return multiple values?", answer: "Not on its own. It returns only the first match. In Excel 365 or 2021, use the FILTER function to return every match." },
      { question: "Is VLOOKUP still worth learning now that XLOOKUP exists?", answer: "Yes. VLOOKUP is in millions of existing workbooks, works in every Excel version, and the ideas behind it carry straight over to XLOOKUP. Learn VLOOKUP first, then move on to XLOOKUP." },
      { question: "How do I use VLOOKUP with multiple criteria?", answer: "The common approach is a helper column that joins the criteria, for example =A2&\"|\"&B2, and then looking up the combined value. XLOOKUP and INDEX MATCH can also handle this without a helper column." },
    ],
    keepLearning: [
      { category: "functions", slug: "xlookup", label: "XLOOKUP function" },
      { category: "functions", slug: "index-match", label: "INDEX MATCH" },
      { category: "functions", slug: "iferror", label: "IFERROR function" },
      { category: "how-to", slug: "relative-vs-absolute-references", label: "Absolute vs relative references" },
      { category: "how-to", slug: "vlookup-with-multiple-criteria", label: "VLOOKUP with multiple criteria" },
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
