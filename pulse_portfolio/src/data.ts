// Start here for personal edits. Paths start at public/. Keep this module
// independent of the browser so Vite and the validation command can read it.
import type { NonEmpty, Milestone, Pair, WorkEntry } from './content'

const city = 'Dhaka'
export const profile = {
  name: 'Ashikur Rahman Nihal',
  role: 'Software Implementation Engineer',
  location: 'Khilkhet, ' + city,
  city,
  country: 'Bangladesh',
  timeZone: 'Asia/Dhaka',
  since: 2024,
  phone: '01715329376',
  email: 'arnihal.cs@gmail.com',
  portrait: '/art/profile.png',
  tvPhoto: '/art/coding.png',
  tvAlt: 'Developer in an olive hoodie coding at a laptop at night',
  summary: 'Explore PHP deployments, client support, web and Android projects.',
  resume: '/resume.pdf',
  availability: 'Software implementation and client support',
  bio: 'I help clients deploy PHP applications, configure servers and resolve issues with their development teams.',
  links: [
    { name: 'LinkedIn', badge: 'in', url: 'https://www.linkedin.com/in/arnihal/' },
    { name: 'GitHub', badge: 'GH', url: 'https://github.com/AR-NIHAL' },
  ],
}

// These product areas share one role, date range and implementation workflow.
const spaGreen = {
  type: 'Implementation',
  context: 'SpaGreen Creative · April 2025 – October 2026',
  employer: 'SpaGreen Creative',
  year: '2025–26',
  url: '',
  workflow: [
    ['Requirements', 'Clarify the client’s workflow and configuration needs.'],
    ['Deployment', 'Help the client install and configure the application.'],
    ['Support', 'Reproduce reported issues, share logs with developers and follow up with the client.'],
  ],
} as const

// id is the public number in #/project/<id>. Preserve it across renames and
// reordering. Array order controls the TV, folder, Home and Next buttons.
export const projects = [
  {
    id: 2,
    title: 'BMI Buzz',
    year: '2024',
    category: 'Android app',
    type: 'Project',
    context: 'December 2024',
    image: '/art/bmi.webp',
    url: 'https://github.com/AR-NIHAL/BmiCalculator',
    tech: ['Kotlin', 'Jetpack Compose'],
    workflow: [
      ['Input', 'Enter height and weight.'],
      ['Calculation', 'Calculate body mass index from the two values.'],
      ['Result', 'Display the BMI value and its category.'],
    ],
    description: 'I built a Kotlin app that calculates body mass index and displays the corresponding category.',
    detail: 'I used Jetpack Compose to build the Android interface. The screen keeps the measurements, calculated value and category easy to read.',
  },
  {
    id: 3,
    ...spaGreen,
    title: 'WhatsApp Marketing Automation',
    category: 'Marketing automation',
    image: '/art/messaging.webp',
    tech: ['Client onboarding', 'Application setup', 'Configuration'],
    description: 'I supported clients implementing software that automates WhatsApp marketing.',
    detail: 'My work at SpaGreen included gathering requirements, helping with installation and configuration, and following up on issues clients encountered during deployment.',
  },
  {
    id: 1,
    title: 'Renamed Assessment Portal',
    year: '2024',
    category: 'Web application',
    type: 'Project',
    context: 'October 2024',
    image: '/art/exam.webp',
    url: 'https://github.com/AR-NIHAL/Online-Exam-Evaluator',
    tech: ['HTML', 'CSS', 'JavaScript', 'PHP', 'MySQL'],
    workflow: [
      ['User roles', 'Manage users and their access to the system.'],
      ['Assessments', 'Organize online assessments.'],
      ['Evaluations', 'Keep evaluation records for each assessment.'],
    ],
    description: 'I built a role-based web application for managing users, assessments and evaluations.',
    detail: 'The application brings user management and assessment records together. Each person’s role determines which parts of the evaluation process they can access.',
  },
  {
    id: 4,
    ...spaGreen,
    title: 'Social Media Marketing',
    category: 'Marketing software',
    image: '/art/social.webp',
    tech: ['Requirements gathering', 'Troubleshooting', 'Developer coordination'],
    description: 'I helped clients put social media marketing software to work in their own environments.',
    detail: 'I worked between clients and developers to understand the reported behavior, reproduce issues and document the steps and relevant logs for investigation.',
  },
  {
    id: 5,
    ...spaGreen,
    title: 'Point of Sale',
    category: 'POS systems',
    image: '/art/pos.webp',
    tech: ['Deployment', 'Issue tracking', 'Technical support'],
    description: 'I assisted with point-of-sale software deployment and configuration at SpaGreen.',
    detail: 'I worked with clients to understand how they used the system, diagnosed implementation issues and followed up with the development team through resolution.',
  },
  {
    id: 17,
    title: 'Sample Local Project',
    year: '2024',
    category: 'Web application',
    type: 'Project',
    context: 'October 2024',
    image: '/art/exam.webp',
    url: '',
    tech: ['HTML', 'CSS', 'JavaScript', 'PHP', 'MySQL'],
    workflow: [
      ['Local example workflow', 'Manage users and their access to the system.'],
      ['Assessments', 'Organize online assessments.'],
      ['Evaluations', 'Keep evaluation records for each assessment.'],
    ],
    description: 'I built a role-based web application for managing users, assessments and evaluations.',
    detail: 'The application brings user management and assessment records together. Each person’s role determines which parts of the evaluation process they can access.',
  },
] as const satisfies NonEmpty<WorkEntry>

export const experience = [
  ['Apr 2025 – Oct 2026', 'Software Implementation Engineer', 'SpaGreen Creative',
    'Mirpur DOHS, Dhaka. I coordinated PHP application deployments, helped clients configure servers and investigated reported issues. I documented logs, affected files and reproduction steps for developers, then followed up with clients through resolution.'],
  ['Nov 2024 – Jan 2025', 'Mobile Application Developer Intern', 'Bondstein Technologies Limited',
    'Tejgaon, Dhaka. I contributed to Kotlin features and bug fixes for Android apps. I tested application workflows and investigated issues with guidance from senior developers.'],
] as const satisfies NonEmpty<Milestone>

export const education = [
  ['Feb 2021 – Feb 2025', 'B.Sc. in Computer Science & Engineering', 'Green University of Bangladesh', 'Purbachal American City, Kanchon 1460'],
  ['2019', 'Higher Secondary Certificate', 'Uttara High School & College', 'Uttara, Dhaka 1230'],
] as const satisfies NonEmpty<Milestone>

export const skills = [
  ['Deployment', 'Application installation and configuration, VPS setup, server configuration, SSL, domains and troubleshooting.'],
  ['Client support', 'Requirements gathering, onboarding, technical communication, developer coordination, escalation and follow-up.'],
  ['Issue management', 'Bug reproduction, error log analysis, technical documentation, issue reporting and implementation records.'],
  ['Tools and platforms', 'Microsoft Teams, Jira (basic), Git, GitHub, Postman, FileZilla, Chrome DevTools, phpMyAdmin, cPanel, CloudPanel and aaPanel.'],
  ['Technical foundation', 'PHP, MySQL (basic), Linux, SSH, Nginx, REST APIs, Kotlin and Dart.'],
] as const satisfies NonEmpty<Pair>

const count = (value: number) => String(value).padStart(2, '0')

export const figures = [
  ['1+', 'Year in software implementation'],
  [count(projects.filter(p => p.type === 'Implementation').length), 'Product areas supported'],
  [count(projects.filter(p => p.url).length), 'Projects on GitHub'],
] as const satisfies NonEmpty<Pair>

export const letter = [
  'I’m Nihal, a software implementation engineer based in Khilkhet, Dhaka. I studied Computer Science and Engineering at Green University of Bangladesh and started my career working on Android apps at Bondstein.',
  'At SpaGreen Creative, I helped clients install and configure software. When something went wrong, I reproduced the issue, checked the logs and gave the development team a clear account of what happened. I stayed in touch with the client until the issue was resolved.',
]

export const tools = ['GitHub', 'Postman', 'DevTools', 'FileZilla', 'cPanel', 'CloudPanel', 'aaPanel', 'phpMyAdmin', 'Teams']
export const gallery = [
  ['Server setup', '/art/server.webp'],
  ['Issue investigation', '/art/debug.webp'],
  ['Client onboarding', '/art/messaging.webp'],
  ['Web development', '/art/exam.webp'],
  ['Android development', '/art/bmi.webp'],
  ['Point-of-sale software', '/art/pos.webp'],
] as const satisfies NonEmpty<Pair>
export const steps = [
  ['Requirements', 'Client request\nExpected workflow\nTarget environment', 'I ask the client about the task they need to complete and how their current setup works.'],
  ['Deployment', 'Install application\nConfigure server\nCheck domain and SSL', 'I assist with installation and configuration, including VPS setup, domain configuration and SSL.'],
  ['Investigation', 'Reproduce the issue\nRead the error log\nIdentify affected files', 'I narrow down a problem by repeating the client’s steps and checking what the logs show.'],
  ['Follow-up', 'Share findings\nTrack the issue\nUpdate the client', 'I document what I found for the development team and follow up with the client until the issue is resolved.'],
] as const satisfies NonEmpty<readonly [title: string, note: string, explanation: string]>
export const services = [
  ['Application deployment', '/art/server.webp'],
  ['Client onboarding', '/art/messaging.webp'],
  ['Bug investigation', '/art/debug.webp'],
  ['PHP web applications', '/art/exam.webp'],
  ['Android development', '/art/bmi.webp'],
] as const satisfies NonEmpty<Pair>
