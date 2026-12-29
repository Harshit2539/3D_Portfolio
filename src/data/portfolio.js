export const person = {
  name: 'Harsh Tyagi',
  role: 'Software Development Engineer',
  base: 'Ghaziabad, Uttar Pradesh, India',
  email: 'tyagiharshit2539@gmail.com',
  linkedin: 'https://www.linkedin.com/in/harshtyagi25',
  github: 'https://github.com/Harshit2539',
  resume: '/resume.pdf',
};

export const about = {
  beats: [
    'I build software that reads drawings, runs classrooms and keeps companies moving.',
    'I started with enterprise data, writing SQL and SAP HANA queries. Then I trained vision models to find rooms and windows in floor plans.',
    'Today I take products the whole way, from the first schema to the server they run on.',
  ],
  facts: [
    ['Building since', '2024, around 2.5 years of hands-on work'],
    ['Now', 'Software Development Engineer at OTB Strategy, New Delhi'],
    ['Studied', 'B.Tech in Computer Science, AI and Machine Learning'],
    ['Based in', 'Ghaziabad, Uttar Pradesh'],
  ],
};

export const skills = [
  { name: 'Languages', items: ['C', 'Java', 'Python', 'JavaScript', 'PHP', 'SQL'] },
  { name: 'Interfaces', items: ['React.js', 'HTML5', 'CSS3', 'Tailwind CSS', 'Bootstrap', 'WordPress', 'Elementor'] },
  { name: 'Backend', items: ['Node.js', 'Express.js', 'Laravel', 'FastAPI', 'REST APIs', 'JWT authentication', 'Encryption', 'API design'] },
  { name: 'Data', items: ['MongoDB', 'MySQL', 'PostgreSQL', 'SAP HANA', 'Normalization', 'Crystal Reports'] },
  { name: 'Applied AI', items: ['Computer vision', 'YOLOv8', 'Model training', 'Fine-tuning', 'Dataset curation', 'Image annotation', 'Prompt engineering', 'n8n automation'] },
  { name: 'Delivery', items: ['Docker', 'AWS', 'Linux', 'SSH', 'cPanel', 'GoDaddy', 'Netlify', 'Git', 'GitHub'] },
];

export const projects = [
  {
    id: 'takeoff',
    title: 'AI Takeoff',
    full: 'AI Takeoff & Estimation Platform for Construction',
    line: 'Upload a PDF or CAD drawing and get measurements back. Custom-trained vision models find the rooms and windows, then the platform does the estimating.',
    details: [
      'Automated text extraction, scale detection and measurement, using custom YOLO detection and segmentation models.',
      'Manual scale override for drawings where the scale is missing or inconsistent.',
      'Full SaaS around it: authentication, role-based access, subscriptions and real-time estimates.',
    ],
    stack: ['React.js', 'Node.js', 'Express.js', 'MongoDB', 'Python', 'FastAPI', 'YOLOv8', 'LLMs'],
    live: 'https://ai-architecture.redianglobal.com/',
    code: 'https://github.com/Harshit2539/AI-Architecture-AI-Construction-Takeoff-',
  },
  {
    id: 'campus',
    title: 'LMS SaaS',
    full: 'Multi-tenant Learning Management System',
    line: 'One learning platform that many organizations share without ever seeing each other. Each has its own data, roles, plan and limits.',
    details: [
      'Plans control how many users, instructors and courses each organization can have.',
      'Welcome emails, renewal notices and expiry reminders run on schedulers and queue workers.',
      'Live classes, payments, bulk user import, certificates and several languages, over JWT-secured REST APIs.',
    ],
    stack: ['Laravel 9', 'PHP', 'MySQL', 'Blade', 'JavaScript', 'Redis', 'REST APIs'],
    code: 'https://github.com/Harshit2539/Learning_Management_System',
  },
  {
    id: 'archive',
    title: 'AI Tender',
    full: 'AI Tender Management & Document Intelligence System',
    line: 'Tenders arrive as piles of documents. This reads them, pulls out what matters and predicts the chance of winning.',
    details: [
      'LLM pipelines extract budget, timelines, eligibility criteria and requirements.',
      'Secure document storage for many companies, with uploads in multiple file formats.',
      'Live analysis tracking, with reports generated as PDF, Excel and Word.',
    ],
    stack: ['React.js', 'Node.js', 'MongoDB', 'Python', 'FastAPI', 'LLMs', 'Prompt engineering'],
    live: 'https://redian-ai-tendor.redianglobal.com/',
    code: 'https://github.com/Harshit2539/AI-DMS-Document-Management-System-',
  },
  {
    id: 'attendance',
    title: 'ABC HRMS',
    full: 'Human Resource Management System',
    line: 'Attendance, leave, internal communication and everyday HR work, in one web system.',
    details: [
      'Covers the employee lifecycle, from attendance to leave management.',
      'Secure authentication, with role-based access to every module.',
      'Database-driven Laravel modules behind a responsive interface.',
    ],
    stack: ['PHP', 'Laravel', 'SQL', 'Vue.js', 'Bootstrap', 'Tailwind CSS'],
    live: 'https://hrms-in.redianglobal.com/login',
    code: 'https://github.com/Harshit2539/HR_MANAGEMENT_SYSTEM',
  },
  {
    id: 'district',
    title: 'BSES CleanUp',
    full: 'Complaint and Service Request Platform',
    line: 'An internal platform for working through long-pending consumer complaints and service requests until every one is closed.',
    details: [
      'Follows each complaint through its lifecycle and monitors it against its SLA.',
      'Reporting dashboards that support field operations.',
    ],
    stack: ['PHP', 'Laravel', 'JavaScript', 'SQL', 'Vue.js', 'Bootstrap', 'AJAX'],
    live: 'https://cleanup-dev.redianglobal.com/admin/dashboard',
    code: 'https://github.com/Harshit2539/BSES_CleanUp_Management_system',
  },
];

export const journey = [
  {
    when: 'Aug 2021 to Jun 2025',
    title: 'R.D. Engineering College',
    role: 'B.Tech, Computer Science (AI & Machine Learning)',
    where: 'Ghaziabad',
    points: ['Specialized in artificial intelligence and machine learning.', 'Graduated with a CGPA of 8.05 out of 10.'],
  },
  {
    when: 'Jul to Dec 2024',
    title: 'MaiVin Consulting',
    role: 'Software Engineer Intern',
    where: 'Greater Noida',
    points: ['Queried and analyzed enterprise data with SQL and SAP HANA.', 'Built Crystal Reports that supported decisions on SAP Business One projects.'],
  },
  {
    when: 'Jan 2025 to Aug 2026',
    title: 'Redian Software',
    role: 'Software Development Engineer',
    where: 'Noida',
    points: ['Worked on AI construction takeoff and tender prediction, from model training to deployment.', 'Trained image models on windows and floor plans, and served them to web apps through APIs.', 'Built and maintained production Laravel applications.'],
  },
  {
    when: 'Sep 2026 to now',
    title: 'OTB Strategy',
    role: 'Software Development Engineer',
    where: 'New Delhi',
    points: ['Leading the company website’s move from WordPress to the MERN stack.', 'Running hosting, DNS, servers and deployments, and building client websites.', 'Building AI marketing agents for WhatsApp and LinkedIn with n8n and LLMs.'],
  },
];

export const credentials = [
  { title: 'Vision Drive: Smart Object Detection for Autonomous Vehicles', by: 'Research paper, IJIRT', href: 'https://ijirt.org/article?manuscript=175821' },
  { title: 'AWS Cloud Practitioner, Foundations', by: 'Amazon Web Services', href: 'https://www.credly.com/badges/5bdc9df8-69d5-4013-8e48-d765c2a2ec5a/linked_in_profile' },
  { title: 'Google Cloud Computing Foundations', by: 'Google Cloud', href: 'https://www.linkedin.com/posts/harshtyagi25_googlecloud-googlecloudplatform-googlecloudcertified-activity-7174431486442446848-oSzj' },
  { title: 'Version Control', by: 'Meta, on Coursera', href: 'https://www.coursera.org/account/accomplishments/verify/C7CXWZYLXDVK' },
  { title: 'Java, 4 stars', by: 'HackerRank' },
];

export const practice = [
  { title: 'Whole platforms', text: 'Multi-tenant SaaS with roles, plans and subscriptions, built in Laravel or MERN from schema to dashboard.' },
  { title: 'Trained eyes', text: 'Custom vision models, from annotating the dataset to serving predictions inside a web app.' },
  { title: 'Work that runs itself', text: 'LLM agents and n8n workflows that handle WhatsApp and LinkedIn marketing.' },
  { title: 'Sites that last', text: 'Client websites, from WordPress to full stack, with the deployment, performance work and support behind them.' },
];
