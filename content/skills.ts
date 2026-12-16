export type SkillCategory = { id: string; label: string; short: string; skills: string[] };

export const skillCategories: SkillCategory[] = [
  {
    id: "data",
    label: "Data, BI & AI",
    short: "Data/BI/AI",
    skills: [
      "Business Intelligence & Strategic Monitoring",
      "Data Mining",
      "Decision Support Systems",
      "Statistical Learning",
      "Artificial Intelligence",
      "Data Analysis",
      "Information & Knowledge Engineering",
      "Advanced Databases",
    ],
  },
  {
    id: "stack",
    label: "Modern Data Stack",
    short: "Data Stack",
    skills: ["Python", "Advanced SQL", "dbt", "Docker", "Airflow", "BigQuery", "DuckDB", "Power BI", "Streamlit", "GitHub Actions"],
  },
  {
    id: "swe",
    label: "Software Engineering & Web",
    short: "Software",
    skills: [
      "Java / Java EE",
      "Distributed Applications",
      "C / C++ (OOP & Data Structures)",
      ".NET",
      "PHP (MVC)",
      "Web Development",
      "UML Modeling",
      "Advanced Algorithms",
    ],
  },
  {
    id: "ops",
    label: "Systems, Ops & Business",
    short: "Systems/Biz",
    skills: ["Linux Admin", "Computer Networks", "ERP", "Operations Research", "Project Management", "Accounting & Management"],
  },
  {
    id: "lang",
    label: "Languages",
    short: "Languages",
    skills: ["English", "French", "Arabic", "Spanish (academic)"],
  },
];
