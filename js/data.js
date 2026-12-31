// ------------------------------------------------------------
// All portfolio content. Edit here and the whole site updates:
// the 3D town, the project cards, the toolbox and the journey.
// Numbers below were counted from the project repos and resumes.
// ------------------------------------------------------------

export const profile = {
  name: 'Raj Patel',
  email: 'rajp251205@gmail.com',
  github: 'https://github.com/Patelraj2512',
  linkedin: 'https://www.linkedin.com/in/raj-patel-300141283',
  place: 'Gujarat, India',
  status: 'Open to internships and graduate roles',
  resumes: [
    { label: 'Cloud', file: 'assets/resume/Raj_Patel_Cloud.pdf' },
    { label: 'DevOps', file: 'assets/resume/Raj_Patel_DevOps.pdf' },
    { label: 'Cyber security', file: 'assets/resume/Raj_Patel_Cyber_Security.pdf' },
  ],
};

// The last word of the hero title cycles through these
export const heroWords = ['fix', 'ship', 'scale', 'defend'];

// Each featured project is a building in the town.
// building: tower | fort | buckets | control | observatory | radar | farm | mast
// short: the name on the building's tag and in the dock
// stats: [value, label] pairs shown big in the project card
// flow: the steps of the animated "how it works" strip
// repo: paste the GitHub URL; empty links fall back to your profile.
export const featured = [
  {
    id: 'zerotrace',
    building: 'tower',
    place: 'The Watchtower',
    title: 'ZeroTrace',
    short: 'ZeroTrace',
    kind: 'Web and API security',
    line: 'Point it at any website or API. It comes back with a severity-graded report.',
    text: 'A security assessment platform that hunts for SQL injection, XSS and security misconfigurations. A built-in heuristic scanner works on its own, and Nuclei, ffuf, Dalfox and sqlmap plug in as extra engines. Every scan is tracked and exported as a PDF.',
    points: [
      'Five scan engines: a built-in heuristic scanner plus Nuclei, ffuf, Dalfox and sqlmap',
      'Scan history and severity-graded findings in a React dashboard',
      'FastAPI backend with PDF report generation',
    ],
    stack: ['React', 'FastAPI', 'Python', 'SQLite', 'Nuclei', 'sqlmap'],
    stats: [['5', 'scan engines'], ['3', 'bug classes hunted'], ['PDF', 'report per scan']],
    flow: ['Target URL or API', 'Crawl and fuzz', 'SQLi, XSS, misconfig checks', 'Severity grading', 'PDF report'],
    repo: '',
  },
  {
    id: 'cybersentinel',
    building: 'fort',
    wide: true,
    place: 'The Fort',
    title: 'CyberSentinel',
    short: 'CyberSentinel',
    kind: 'Intrusion detection',
    line: 'Turns a flood of raw logs into one number: how worried you should be.',
    text: 'Parses Apache, Nginx, auth.log, Windows and firewall logs, runs every line through Sigma-style detection rules and an Isolation Forest anomaly model, and fuses both into a 0 to 100 risk score for each source.',
    points: [
      '10 detection rules tagged with MITRE ATT&CK, from SSH brute force to sudo privilege escalation',
      'Live alerts over WebSockets; JWT auth with admin, analyst and viewer roles',
      'PostgreSQL and MongoDB, shipped with Docker, Kubernetes and GitHub Actions CI',
    ],
    stack: ['FastAPI', 'React', 'TypeScript', 'PostgreSQL', 'MongoDB', 'scikit-learn', 'Docker', 'Kubernetes'],
    stats: [['10', 'detection rules'], ['34', 'API endpoints'], ['17', 'automated tests']],
    flow: ['Raw logs in', 'Parse 5 log formats', 'Rules + ML anomaly model', 'Risk score 0 to 100', 'Live alert'],
    repo: '',
  },
  {
    id: 'remediation',
    building: 'buckets',
    place: 'The Bucket Yard',
    title: 'Cloud Misconfiguration Auto-Remediation',
    short: 'Auto-Fix',
    kind: 'AWS, event-driven',
    line: 'Make an S3 bucket public and it is locked again in under 10 seconds. Nobody has to wake up.',
    text: 'CloudTrail records the change, EventBridge catches the event, and a Lambda function puts the public access block straight back. Event-driven, serverless, with no human in the loop. The little yellow drone in the yard is that Lambda.',
    points: [
      'Real-time detection from CloudTrail management events',
      'EventBridge rule routes only the risky API calls',
      'Lambda re-applies the S3 public access block automatically',
    ],
    stack: ['AWS Lambda', 'EventBridge', 'CloudTrail', 'S3', 'IAM', 'Python'],
    stats: [['<10 s', 'public to locked'], ['0', 'humans in the loop'], ['4', 'AWS services wired']],
    flow: ['Bucket goes public', 'CloudTrail logs it', 'EventBridge routes it', 'Lambda blocks access', 'Locked in under 10 s'],
    repo: '',
  },
  {
    id: 'siem',
    building: 'control',
    place: 'The Control Room',
    title: 'SIEM and Threat Monitoring Dashboard',
    short: 'SIEM',
    kind: 'Security operations',
    line: 'A full SOC pipeline: Wazuh agents in, live alerts and a threat map out.',
    text: 'Wazuh watches the endpoints, Logstash enriches every alert with GeoIP, Elasticsearch stores it, and a FastAPI and React console streams it live to the analyst.',
    points: [
      'Live alert feed, full-text log explorer and a GeoIP threat map',
      'Incident board with MITRE tags, behind JWT, role-based access and MFA',
      '27 API endpoints, including a WebSocket alert stream',
    ],
    stack: ['Wazuh', 'ELK Stack', 'FastAPI', 'React', 'Redis', 'PostgreSQL'],
    stats: [['27', 'API endpoints'], ['Live', 'WebSocket alerts'], ['3', 'auth layers']],
    flow: ['Wazuh agents', 'Logstash + GeoIP', 'Elasticsearch', 'FastAPI + WebSocket', 'SOC console'],
    repo: '',
  },
  {
    id: 'csx',
    building: 'observatory',
    place: 'The Observatory',
    title: 'Cyber Sentinel X',
    short: 'Sentinel X',
    kind: 'Threat intelligence',
    line: 'A command centre that tracks exploited CVEs and live malicious URLs on a 3D globe.',
    text: 'Celery workers poll CISA KEV every 6 hours, URLhaus every 5 minutes and NVD critical CVEs every hour. Everything lands in PostgreSQL and the attacks are drawn as arcs on a full-screen 3D globe.',
    points: [
      'CVE tracker, IOC lookup and feed-health monitoring',
      'Four Docker containers: PostgreSQL, Redis, FastAPI and Celery',
      'Globe built with React Three Fiber',
    ],
    stack: ['Next.js', 'Three.js', 'FastAPI', 'Celery', 'Redis', 'PostgreSQL', 'Docker'],
    stats: [['3', 'threat feeds'], ['5 min', 'URLhaus refresh'], ['14', 'API endpoints']],
    flow: ['CISA KEV, URLhaus, NVD', 'Celery workers', 'PostgreSQL', 'FastAPI', '3D attack globe'],
    repo: '',
  },
  {
    id: 'nvscan',
    building: 'radar',
    place: 'The Radar',
    title: 'nvscan',
    short: 'nvscan',
    kind: 'Network security CLI',
    line: 'One command, from "what is on this network?" to a CVE report.',
    text: 'Sweeps the network with ARP, scans TCP and UDP ports, fingerprints services with nmap, then looks up real CVEs with CVSS scores and writes a colour terminal report, JSON and a self-contained HTML dashboard.',
    points: [
      'Quick, full, stealth and vuln scan profiles',
      'ARP sweep with Scapy, TCP SYN and UDP scans, nmap version detection',
      'CVE lookup against the NVD API with CVSS scores',
    ],
    stack: ['Python', 'Scapy', 'Nmap', 'NVD API'],
    stats: [['4', 'scan profiles'], ['3', 'report formats'], ['1', 'command']],
    flow: ['ARP host sweep', 'Port scan', 'Service fingerprint', 'CVE + CVSS lookup', 'HTML report'],
    repo: '',
  },
  {
    id: 'agri',
    building: 'farm',
    place: 'The Farm',
    title: 'Agri Connect',
    short: 'AgriConnect',
    kind: 'Flutter marketplace',
    badge: 'Top 10 · Odoo x Gujarat Vidyapith Hackathon',
    line: 'Farmers sell straight to the people who eat their food. Built at a hackathon, finished in the top 10.',
    text: 'Our team built it at the Odoo x Gujarat Vidyapith Hackathon 2025 and made the top 10. It is a Flutter app with two sides: farmers list produce and manage orders from a dashboard, and consumers browse, order and track deliveries. Surplus produce can be donated to NGOs, and the whole app speaks English, Hindi and Gujarati.',
    points: [
      'Top 10 finish at the Odoo x Gujarat Vidyapith Hackathon 2025, as a team',
      'Separate farmer and consumer journeys across 20 screens',
      'Supabase auth and a 7-table schema: users, products, orders, ratings, NGOs, donations',
      'In-app language switch between English, Hindi and Gujarati',
    ],
    stack: ['Flutter', 'Dart', 'Supabase', 'PostgreSQL', 'Provider'],
    stats: [['Top 10', 'at the hackathon'], ['20', 'app screens'], ['3', 'languages']],
    flow: ['Farmer lists produce', 'Consumer orders', 'Farmer ships', 'Delivery tracked', 'Surplus donated'],
    repo: '',
  },
  {
    id: 'netmon',
    building: 'mast',
    place: 'The Signal Mast',
    title: 'Network Monitoring Tool',
    short: 'NetMonitor',
    kind: 'Real-time network monitoring',
    line: 'Knows the second a device on your network goes down, and says so out loud.',
    text: 'A Flask dashboard that pings every device you give it on background threads, charts latency live with Chart.js and refreshes every 5 seconds without a page reload. When a device drops, its card flashes red and an alarm plays. The glowing packets flying from the mast are those pings.',
    points: [
      'UP and DOWN status with live latency charts for many IPs at once',
      'Audio and visual alerts the moment a host goes offline',
      'Login, pause and resume pinging, and CSV export of the full history',
    ],
    stack: ['Python', 'Flask', 'Threading', 'Chart.js', 'JavaScript'],
    stats: [['5 s', 'live refresh'], ['2', 'kinds of alert'], ['CSV', 'history export']],
    flow: ['Add device IPs', 'Background ping threads', 'Latency + status', 'Red alert + sound', 'CSV history'],
    repo: '',
  },
];

// The cloud floating above the town. Its project list comes from the
// 'Cloud' entries in the archive below.
export const cloud = {
  place: 'The Cloud',
  title: 'The serverless corner',
  short: 'Serverless',
  kind: 'AWS serverless',
  line: 'Serverless work lives up here: no buildings, no servers to babysit.',
  text: 'Every box on the conveyor belt flies up here. These builds run entirely on managed AWS services, so they scale on their own and cost nothing while idle.',
  stack: ['Lambda', 'API Gateway', 'DynamoDB', 'Python'],
  stats: [['2', 'serverless builds'], ['0', 'servers to patch'], ['3', 'AWS services']],
  flow: ['HTTPS request', 'API Gateway', 'Lambda function', 'DynamoDB', 'JSON response'],
};

export const filters = ['All', 'Security', 'Cloud', 'Web', 'Mobile', 'Tools'];

export const archive = [
  { title: 'Serverless Task Management API', cat: 'Cloud', text: 'REST API with CRUD, pagination, deadline tracking, overdue detection and query-based filtering, on a fully serverless stack.', stack: ['Lambda', 'API Gateway', 'DynamoDB', 'Python'] },
  { title: 'Lumina expense tracker', cat: 'Cloud', text: 'A serverless expense tracker with sign-in and a spending dashboard, backed by AWS.', stack: ['API Gateway', 'Lambda', 'DynamoDB', 'JavaScript'] },
  { title: 'PDFortress', cat: 'Security', text: 'Multi-layered static analysis of uploaded PDFs that flags malicious structures with YARA rules. Team project.', stack: ['FastAPI', 'YARA', 'Celery', 'React'] },
  { title: 'Live location tracking lab', cat: 'Security', lab: true, text: 'Ran an open-source live GPS tracker (madhanmaaz/live-location-tracker) to study how one shared link and one "Allow" tap can leak a phone\'s real-time location. A social engineering awareness lab.', stack: ['Node.js', 'Socket.IO', 'Cloudflare Tunnel', 'Social engineering'] },
  { title: 'Tiffinwala', cat: 'Web', text: 'Attendance, client management and automated monthly billing for a tiffin service business.', stack: ['React', 'TypeScript', 'Express', 'MongoDB'], repo: 'https://github.com/Patelraj2512/Tiffinwala' },
  { title: 'Jalaram Hotel POS', cat: 'Web', text: 'An offline-first point of sale in Gujarati and English, with tokens, receipts, QR payments and reports.', stack: ['React', 'TypeScript', 'IndexedDB', 'PWA'] },
  { title: 'CampusConnect', cat: 'Web', text: 'A campus social network with profiles, posts, likes, follows and real-time updates.', stack: ['React', 'Node.js', 'MongoDB', 'WebSockets'] },
  { title: 'Smart Study Companion', cat: 'Web', text: 'Gemini-powered study planner that writes schedules, notes and quizzes and tracks progress.', stack: ['React', 'Express', 'MongoDB', 'Gemini'], repo: 'https://github.com/Patelraj2512/Smart-Study-Compinian' },
  { title: 'BAPS Event Hub', cat: 'Web', text: 'Motion-first event platform for temple communities. In progress.', stack: ['Next.js', 'TypeScript', 'Framer Motion'] },
  { title: 'BookHive', cat: 'Mobile', text: 'Library management app: catalogue, issue and return, fines, notifications and barcode scanning.', stack: ['Flutter', 'Riverpod', 'Firebase'] },
  { title: 'Swayam assignment tracker', cat: 'Tools', text: 'Chrome extension that lists every Swayam/NPTEL assignment with its status and deadline in one overlay.', stack: ['Chrome Extension', 'JavaScript'] },
  { title: 'RAP Traders Pro', cat: 'Tools', text: 'TradingView indicator with a 10-condition confirmation engine and a watch, confirmed, invalidated state machine.', stack: ['Pine Script'] },
];

// "How I ship": the stations a commit passes through
export const pipeline = [
  { name: 'Code', verb: 'Write it', text: 'Small branches, pull requests and reviews, so every change has a story.', tools: ['Git', 'GitHub', 'VS Code'] },
  { name: 'Build', verb: 'Box it up', text: 'The app goes into a Docker image that runs the same on my laptop and in the cloud.', tools: ['Docker', 'Docker Compose'] },
  { name: 'Test', verb: 'Prove it', text: 'Pushes run the tests and linters in CI. If it goes red, it does not leave the yard.', tools: ['GitHub Actions', 'Jenkins'] },
  { name: 'Scan', verb: 'Attack it first', text: 'Before release I try to break it myself: web scans, fuzzing and port checks.', tools: ['OWASP ZAP', 'Burp Suite', 'Nmap'] },
  { name: 'Provision', verb: 'Shape the cloud', text: 'Networks, roles and servers written as code, so the cloud can be rebuilt from scratch.', tools: ['Terraform', 'AWS CLI', 'IAM', 'VPC'] },
  { name: 'Deploy', verb: 'Ship it', text: 'Containers roll out on Kubernetes or EC2, or the code runs serverless on Lambda.', tools: ['Kubernetes', 'EC2', 'Lambda'] },
  { name: 'Watch', verb: 'Keep an eye on it', text: 'Logs, metrics and security alerts flow into dashboards that someone actually reads.', tools: ['CloudWatch', 'ELK Stack', 'Wazuh'] },
  { name: 'Heal', verb: 'Fix it automatically', text: 'When something drifts, an event triggers the fix. Like the public bucket that locks itself.', tools: ['EventBridge', 'Lambda'] },
];

// The two ribbons that scroll across the page
export const marquee = {
  tools: ['AWS', 'Docker', 'Kubernetes', 'Terraform', 'Lambda', 'Jenkins', 'GitHub Actions', 'Wazuh', 'ELK Stack', 'Nmap', 'Burp Suite', 'FastAPI', 'React', 'Flutter', 'Python', 'Linux'],
  words: ['Build it', 'Ship it', 'Watch it', 'Break it', 'Fix it', 'Repeat'],
};

// Sticker colours per group live in css (.st-cloud, .st-devops ...)
export const skills = [
  { key: 'cloud', name: 'Cloud', items: ['AWS', 'Lambda', 'EC2', 'S3', 'DynamoDB', 'API Gateway', 'EventBridge', 'CloudTrail', 'IAM', 'VPC', 'CloudWatch', 'RDS'] },
  { key: 'devops', name: 'DevOps', items: ['Docker', 'Kubernetes', 'Jenkins', 'GitHub Actions', 'Terraform', 'Linux', 'Bash', 'Git', 'Nginx', 'Docker Compose'] },
  { key: 'security', name: 'Security', items: ['Nmap', 'Wireshark', 'Burp Suite', 'OWASP ZAP', 'Wazuh', 'ELK Stack', 'Scapy', 'YARA', 'Nuclei', 'sqlmap'] },
  { key: 'code', name: 'Code', items: ['Python', 'JavaScript', 'TypeScript', 'Java', 'C / C++', 'SQL', 'React', 'Next.js', 'Node.js', 'FastAPI', 'Flask', 'Flutter', 'MongoDB', 'PostgreSQL', 'Supabase'] },
];

export const journey = [
  { when: '2021', title: 'Std. 10, GSHSEB', place: 'Knowledge High School', text: 'Finished with a 95.67 percentile.' },
  { when: '2023', title: 'Std. 12 Science, GSHSEB', place: 'Knowledge High School', text: 'Science stream, and a JEE Main score of 79.22.' },
  { when: '2023 to 2027', title: 'B.Tech, Information Technology', place: 'Charotar University of Science and Technology', text: 'Coursework in object-oriented programming, data structures and algorithms, DBMS and computer networks. Most of what is in this town was built here.' },
  { when: 'May to Jun 2025', title: 'React.js intern', place: 'Tech Elecon Pvt. Ltd.', text: 'Built React.js features with Tailwind CSS and Supabase, focused on performance and component efficiency, and worked with the team on debugging and UI/UX against deadlines.' },
  { when: '2025', title: 'Top 10 at a hackathon', place: 'Odoo x Gujarat Vidyapith Hackathon', text: 'Our team built Agri Connect, a Flutter marketplace that links farmers straight to buyers, and finished in the top 10. It is the farm in the town.' },
  { when: 'During B.Tech', title: 'NSS coordinator', place: 'National Service Scheme, DEPSTAR, CHARUSAT', text: 'Organised and ran workshops for students at DEPSTAR as an NSS coordinator.' },
  { when: 'May to Jun 2026', title: 'Software engineer intern', place: 'Invisible Fiction Pvt. Ltd., Anand', text: 'Front end of a cloud and AI healthcare platform in Flutter and Dart, with Python and SQLite on the back end.' },
];

// colour: red | blue | yellow | mint | navy. Add new certificates to this list.
export const certs = [
  { name: 'Ethical Hacking Essentials', by: 'EC-Council', color: 'red' },
  { name: 'Google Cybersecurity Professional Certificate', by: 'Google', color: 'blue' },
  { name: 'AWS Academy Graduate, Cloud Developing', by: 'Amazon Web Services', color: 'yellow' },
  { name: 'Cloud Security badge', by: 'Credly', color: 'mint' },
  { name: 'Cloud Computing', by: 'NPTEL, IIT Kharagpur', color: 'navy' },
];

// What Bit the robot says when you poke him
export const bitLines = [
  "Hi! I'm Bit, Raj's build bot.",
  'Click any building to see what Raj built there.',
  "See the yellow λ drone? That's Raj's Lambda, shutting every bucket that goes public.",
  'Every box on the belt is a deploy. Watch it fly up to the cloud!',
  'Those glowing dots from the mast are pings. The whole town gets checked every few seconds.',
  'The radar just found some hosts. Relax, they are ours.',
  'Try the night switch. The town looks great with the lights on.',
  "The farm? Raj's team built that app at a hackathon and made the top 10.",
  'I run on chai and YAML.',
  'Psst. The watchtower never sleeps.',
];

// The "Beat my Lambda" mini game
export const game = {
  seconds: 30,
  lambda: 'My Lambda: every bucket, under 10 seconds, at 3 a.m. too.',
};
