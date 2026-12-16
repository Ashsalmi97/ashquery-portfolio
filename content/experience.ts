export type Entry = {
  id: string;
  kind: "Education" | "Experience";
  org: string;
  title: string;
  when: string;
  where?: string;
  detail: string;
  tags: string[];
};

export const entries: Entry[] = [
  {
    id: "vmu",
    kind: "Education",
    org: "Vytautas Magnus University (VMU)",
    title: "MSc in Applied Informatics",
    when: "Aug 2026 – Present",
    where: "Kaunas, Lithuania",
    detail: "Back in the lecture hall, this time with opinions about data modeling.",
    tags: ["Applied Informatics", "Research"],
  },
  {
    id: "gsc",
    kind: "Experience",
    org: "Global Security and Consulting",
    title: "Business Intelligence Consultant",
    when: "2022 – 2025",
    detail:
      "Designed data models, ETL pipelines and executive dashboards; turned recurring spreadsheet rituals into automated, trusted reporting.",
    tags: ["Power BI", "SQL", "ETL", "Stakeholders"],
  },
  {
    id: "ensa",
    kind: "Education",
    org: "ENSA Al Hoceima",
    title: "State Engineer, Computer Engineering (BI)",
    when: "2019 – 2022",
    where: "Morocco",
    detail: "Graduated 'Fairly Good' (12.99/20). Final-year project (PFE): 14.25/20.",
    tags: ["BI", "Data Mining", "DSS", "Software Eng."],
  },
];

export type Project = {
  id: string;
  title: string;
  blurb: string;
  stack: string[];
  status: "Live demo" | "Case study" | "In progress";
  repo: string;
  /** public deployment, when there is one */
  live?: string;
  flow: { label: string; note: string }[];
  stat: { value: string; label: string };
};

export const projects: Project[] = [
  {
    id: "pulse",
    title: "LT Tech Jobs Pulse",
    blurb:
      "End-to-end automated data engineering pipeline and real-time analytics dashboard tracking the Lithuanian tech job market.",
    stack: ["Python", "PostgreSQL", "dbt", "Docker", "GitHub Actions", "Sentry"],
    status: "Live demo",
    repo: "https://github.com/Ashsalmi97/lt-tech-jobs-pulse",
    live: "https://pulse.ashquery.dev",
    flow: [
      { label: "Scrape", note: "Python job-board collectors" },
      { label: "Load", note: "PostgreSQL raw tables" },
      { label: "Model", note: "dbt staging → marts" },
      { label: "Automate", note: "Docker + GitHub Actions" },
      { label: "Monitor", note: "Sentry error tracking" },
      { label: "Serve", note: "live dashboard" },
    ],
    stat: { value: "LT", label: "tech job market, tracked live" },
  },
];
