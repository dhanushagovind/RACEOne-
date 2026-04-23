export type RaceDomain =
  | 'Business Analytics'
  | 'Artificial Intelligence'
  | 'Cyber Security'
  | 'Cloud Architecture and Security'

export interface CuratedProject {
  title: string
  abstract: string
  tags: string[]
  keywords: string[]
}

export const CURATED_RACE_PROJECTS: Record<RaceDomain, CuratedProject[]> = {
  'Business Analytics': [
    {
      title: 'Sales Forecasting and Profit Optimization Dashboard',
      abstract:
        'Build an analytics system that forecasts monthly sales, identifies margin leakage, and recommends pricing and inventory improvements for better profitability.',
      tags: ['Business Intelligence', 'Forecasting', 'Visualization'],
      keywords: ['sales-forecast', 'profit-optimization', 'dashboard'],
    },
    {
      title: 'Customer Churn Risk and Retention Insights Platform',
      abstract:
        'Create a churn analytics platform that segments customers by risk, highlights key churn drivers, and suggests targeted retention actions for each segment.',
      tags: ['Customer Analytics', 'Retention', 'Segmentation'],
      keywords: ['churn', 'retention', 'cohort-analysis'],
    },
  ],
  'Artificial Intelligence': [
    {
      title: 'Multi-Document Research Assistant with Citation Support',
      abstract:
        'Develop an AI assistant that ingests multiple PDFs, answers domain queries, and returns grounded responses with references to source sections.',
      tags: ['NLP', 'LLM Applications', 'Information Retrieval'],
      keywords: ['rag', 'semantic-search', 'citation-aware'],
    },
    {
      title: 'Smart Attendance and Behavior Insight from Classroom Video',
      abstract:
        'Design an AI vision pipeline that tracks attendance and produces non-invasive classroom engagement summaries from short lecture recordings.',
      tags: ['Computer Vision', 'Edge AI', 'Education'],
      keywords: ['vision', 'attendance', 'engagement-analytics'],
    },
  ],
  'Cyber Security': [
    {
      title: 'Phishing URL and Email Threat Detection Workbench',
      abstract:
        'Implement a cyber defense tool that scores suspicious URLs and email headers, explains risk signals, and supports analyst-friendly triage workflows.',
      tags: ['Threat Detection', 'Email Security', 'SOC Tooling'],
      keywords: ['phishing', 'url-analysis', 'threat-scoring'],
    },
    {
      title: 'Security Log Correlation and Incident Alerting Engine',
      abstract:
        'Build a log-correlation engine that combines authentication, endpoint, and network logs to detect suspicious behavior and trigger prioritized alerts.',
      tags: ['SIEM', 'Incident Response', 'Detection Engineering'],
      keywords: ['log-correlation', 'alerting', 'anomaly-detection'],
    },
  ],
  'Cloud Architecture and Security': [
    {
      title: 'Cloud Posture Compliance Auditor for Multi-Environment Setups',
      abstract:
        'Create a cloud posture checker that evaluates infrastructure configurations against security baselines and produces actionable remediation reports.',
      tags: ['Cloud Security', 'Compliance', 'DevSecOps'],
      keywords: ['cspm', 'misconfiguration', 'compliance-audit'],
    },
    {
      title: 'Zero-Trust Access Blueprint with Policy Validation Simulator',
      abstract:
        'Design a zero-trust architecture model and simulator to validate access policies for users, services, and workloads across cloud resources.',
      tags: ['Zero Trust', 'IAM', 'Policy Engineering'],
      keywords: ['zero-trust', 'policy-validation', 'least-privilege'],
    },
  ],
}

export const RACE_DOMAINS = Object.keys(CURATED_RACE_PROJECTS) as RaceDomain[]

export function getCuratedProjectByTitle(domain: string, title: string): CuratedProject | null {
  if (!RACE_DOMAINS.includes(domain as RaceDomain)) return null
  const projects = CURATED_RACE_PROJECTS[domain as RaceDomain]
  return projects.find((project) => project.title === title) || null
}
