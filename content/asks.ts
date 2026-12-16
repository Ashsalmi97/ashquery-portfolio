export type Ask = {
  id: string;
  team: string;
  ask: string;
  /** asks that actually move the numbers survive the "Clean" step */
  matters: boolean;
  outcome?: { value: string; label: string };
  /** scattered position inside the canvas (percent) */
  pos: { x: number; y: number; r: number };
  /** tidy slot once filtered: left or right rail, row index */
  rail?: { side: "l" | "r"; row: number };
};

export const asks: Ask[] = [
  { id: "sales", team: "Sales", ask: "Can we get a custom dashboard by Monday?", matters: true, outcome: { value: "Sun", label: "shipped a day early, zero Excel" }, pos: { x: 6, y: 14, r: -3 }, rail: { side: "l", row: 0 } },
  { id: "exec", team: "Exec", ask: "Do we really need data cleaning?", matters: true, outcome: { value: "−400%", label: "fake growth removed" }, pos: { x: 58, y: 8, r: 2 }, rail: { side: "r", row: 0 } },
  { id: "ops", team: "Ops", ask: "Just one more column in the CSV.", matters: true, outcome: { value: "1", label: "star schema instead of 40 CSVs" }, pos: { x: 30, y: 30, r: -2 }, rail: { side: "l", row: 1 } },
  { id: "fin", team: "Finance", ask: "Why do these two reports disagree?", matters: true, outcome: { value: "1", label: "source of truth, in dbt" }, pos: { x: 74, y: 36, r: 3 }, rail: { side: "r", row: 1 } },
  { id: "pm", team: "PM", ask: "Can we add AI to the pie chart?", matters: true, outcome: { value: "0", label: "nulls left (then we talked AI)" }, pos: { x: 12, y: 58, r: 2 }, rail: { side: "l", row: 2 } },
  { id: "mkt", team: "Marketing", ask: "Can you just SELECT * the whole warehouse?", matters: false, pos: { x: 44, y: 54, r: -4 } },
  { id: "ceo", team: "CEO", ask: "Make the logo bigger on the dashboard.", matters: false, pos: { x: 70, y: 66, r: -2 } },
  { id: "hr", team: "HR", ask: "Export everything to Excel. Weekly. Forever.", matters: false, pos: { x: 36, y: 78, r: 3 } },
  { id: "growth", team: "Growth", ask: "Real-time data for the monthly report.", matters: false, pos: { x: 4, y: 82, r: -2 } },
  { id: "intern", team: "Intern", ask: "I dropped a table. Is that bad?", matters: true, outcome: { value: "5 min", label: "restore from the dbt snapshot" }, pos: { x: 76, y: 86, r: 2 }, rail: { side: "r", row: 2 } },
];

export const steps = [
  { id: "ingest", label: "Ingest", caption: "10 asks, from sales to the C-suite. Only some of them move the numbers." },
  { id: "clean", label: "Clean", caption: "Cut the noise. Keep what changes revenue, cost or trust." },
  { id: "dbt", label: "dbt", caption: "Model it once, test it always. Lineage you can actually read." },
  { id: "automate", label: "Automate", caption: "Scheduled, monitored, alerting. It runs while I sleep." },
  { id: "visualize", label: "Visualize", caption: "Every ask comes back as a number someone can act on." },
] as const;
