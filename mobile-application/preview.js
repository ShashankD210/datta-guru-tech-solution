const services = [
  {
    name: 'IT Infrastructure Management',
    what: 'Coordinated operation and support for business systems, data centers, hardware, and planned infrastructure improvements.',
    why: 'Reliable infrastructure helps reduce avoidable disruption and gives teams a clear path for maintaining and improving essential systems.',
    how: 'We review your environment and priorities, agree the scope, then coordinate support and improvement work with your team.',
  },
  {
    name: 'Networking',
    what: 'Planning, deployment, and operational support for networks that connect users, sites, and systems.',
    why: 'Stable network connections help people access business applications and communicate reliably across locations.',
    how: 'We assess your sites and connectivity needs, then agree a practical plan for implementation or ongoing support.',
  },
  {
    name: 'Cybersecurity Solutions',
    what: 'Advisory and assessment planning to identify security gaps, strengthen defenses, and prioritize remediation.',
    why: 'Understanding security risks helps organizations make informed decisions to protect their systems, information, and operations.',
    how: 'We discuss your objectives, define an authorized scope, and provide findings with practical remediation guidance.',
  },
  {
    name: 'IT Audit & GRC',
    what: 'Guidance on IT controls, governance, risk management, audit readiness, and compliance preparation.',
    why: 'Clear controls and documented practices help teams understand responsibilities, address gaps, and prepare for relevant reviews.',
    how: 'We clarify your objectives, review existing practices, and identify actions aligned with your requirements and risk priorities.',
  },
  {
    name: 'Hardware Maintenance',
    what: 'Diagnostics, maintenance coordination, and lifecycle planning for servers and network equipment.',
    why: 'Regular attention can surface equipment issues earlier and help organizations plan repairs or replacements before disruption grows.',
    how: 'We review equipment and support needs, then coordinate agreed repairs, upkeep, or replacement planning.',
  },
  {
    name: 'Software Installation & Licensing',
    what: 'Installation and configuration of business software, with coordination for customer-provided licenses.',
    why: 'A planned setup helps software work with your environment and ensures licensing responsibilities are considered before deployment.',
    how: 'We confirm system requirements and license responsibilities, agree implementation steps, then coordinate the installation.',
  },
  {
    name: 'Data Center Operations Maintenance',
    what: 'Routine operational checks, maintenance planning, and issue coordination for data-center infrastructure.',
    why: 'Consistent oversight helps teams spot operational concerns and maintain dependable systems that support business services.',
    how: 'We review operating requirements, agree maintenance activities and access procedures, and coordinate approved work.',
  },
  {
    name: 'Cloud Computing',
    what: 'Advisory and migration planning for workloads on AWS, Google Cloud, and Microsoft Azure.',
    why: 'A considered cloud approach helps align workloads with business needs while accounting for security, reliability, and ongoing costs.',
    how: 'We review your infrastructure, workloads, and goals, then outline cloud options and a migration or support approach.',
  },
  {
    name: 'Remote Support Assistance',
    what: 'Helpdesk and engineering assistance delivered remotely using customer-approved access and support channels.',
    why: 'Remote help can resolve many technical issues without waiting for an on-site visit, supporting teams across different locations.',
    how: 'We agree supported systems, secure access, contact channels, and escalation expectations before assisting remotely.',
  },
  {
    name: 'Annual Maintenance Contracts',
    what: 'A planned schedule of maintenance and support activities defined for an agreed service period and scope.',
    why: 'An agreed plan clarifies responsibilities and helps organizations schedule upkeep; the right coverage depends on each environment.',
    how: 'We review covered systems and priorities, then document maintenance activities, responsibilities, and service expectations.',
  },
];

const faqs = [
  ['How do you scope a project?', 'We discuss your requirements, current environment, constraints, and desired outcomes. Scope, responsibilities, timeline, and cost are confirmed in a written proposal.'],
  ['How quickly can technical staff be deployed?', 'Availability and start dates depend on the role, location, and agreed requirements. We confirm timelines after reviewing the request.'],
  ['Are your services backed by service-level agreements?', 'Service levels, response targets, coverage hours, and escalation paths can be defined in a written agreement when applicable. They are not guaranteed unless included in the agreed contract.'],
  ['What cybersecurity and compliance frameworks do you assist with?', 'Our advisory may cover security readiness, remediation planning, control documentation, ISO 27001 implementation support, and privacy readiness. Certification and independent attestations require appropriately authorized or accredited providers.'],
  ['Do you offer customized Annual Maintenance Contracts?', 'Maintenance scope can be planned for systems and equipment based on the environment, coverage needs, and agreed responsibilities.'],
  ['How is project cost estimated?', 'Estimates depend on scope, requirements, delivery timelines, and any third-party products or services. Contact us for a tailored proposal.'],
];

const securityTiers = [
  ['Basic', ['On-demand checks of user-selected files', 'Clear scan results and guidance']],
  ['Silver', ['Batch selection of supported files', 'Session scan history']],
  ['Gold', ['Exportable scan reports', 'Shareable evidence for a support request']],
  ['Platinum', ['Organization readiness checklist', 'Priority support request and deployment guidance']],
];

const content = document.querySelector('#app-content');
const title = document.querySelector('#app-title');
const tabs = [...document.querySelectorAll('[data-tab]')];
const splash = document.querySelector('.splash-screen');
const generatedPreview = /\/(?:production|preproduction)\/preview\//.test(window.location.pathname);
const previewAsset = (name) => generatedPreview ? name : `../../../${name}`;
let activeTab = 'home';
let selectedService = null;
let morePage = null;

function createElement(tag, className, text) {
  const element = document.createElement(tag);
  if (className) element.className = className;
  if (text !== undefined) element.textContent = text;
  return element;
}

function addText(parent, tag, className, text) {
  const element = createElement(tag, className, text);
  parent.append(element);
  return element;
}

function addAction(parent, heading, summary, action, value) {
  const button = createElement('button', 'action-card');
  button.type = 'button';
  button.dataset.action = action;
  if (value !== undefined) button.dataset.value = String(value);
  addText(button, 'span', 'action-title', heading);
  addText(button, 'span', 'action-summary', summary);
  parent.append(button);
  return button;
}

function addPanel(parent, heading, text) {
  const panel = createElement('article', 'info-panel');
  addText(panel, 'h2', '', heading);
  addText(panel, 'p', '', text);
  parent.append(panel);
}

function formatNewsDate(value) {
  if (!value) return 'Date unavailable';
  const date = new Date(value);
  return Number.isNaN(date.valueOf()) ? 'Date unavailable' : new Intl.DateTimeFormat(undefined, { dateStyle: 'medium' }).format(date);
}

function showCyberNews() {
  title.textContent = 'Cybersecurity News';
  addText(content, 'h1', 'page-title', 'Worldwide Cybersecurity News');
  addText(content, 'p', 'section-intro', 'Current updates from global publishers and national cyber security organisations across North America, Europe, the United Kingdom, Asia-Pacific, and Australia.');
  const status = addText(content, 'p', 'preview-note', 'Loading trusted feeds…');
  const list = createElement('div', 'news-list');
  content.append(list);
  const refresh = createElement('button', 'primary-action', 'Refresh news');
  refresh.type = 'button';
  content.append(refresh);
  addAction(content, '← More', 'Return to the More menu.', 'more-home');

  async function loadNews(forceRefresh = false) {
    refresh.disabled = true;
    status.textContent = 'Loading trusted feeds…';
    list.replaceChildren();
    try {
      let data;
      let snapshot = false;
      try {
        if (window.location.protocol === 'file:') throw new Error('Use the local snapshot for file previews');
        const response = await fetch(`/api/cyber-news${forceRefresh ? '?refresh=1' : ''}`, { headers: { Accept: 'application/json' } });
        if (!response.ok) throw new Error('News service unavailable');
        data = await response.json();
      } catch {
        const snapshotPath = generatedPreview ? 'cyber-news-feed.json' : '../../../public/cyber-news-feed.json';
        const response = await fetch(snapshotPath, { cache: 'no-store' });
        if (!response.ok) throw new Error('News snapshot unavailable');
        data = await response.json();
        snapshot = true;
      }
      data.articles.forEach((article) => {
        const card = createElement('article', 'news-card');
        addText(card, 'p', 'news-meta', `${article.source} · ${article.region} · ${formatNewsDate(article.publishedAt)}`);
        const link = createElement('a', 'news-link', article.title);
        link.href = article.url;
        link.target = '_blank';
        link.rel = 'noopener noreferrer';
        card.append(link);
        list.append(card);
      });
      const sourceCount = data.sources?.filter((source) => source.available).length || 0;
      status.textContent = `${snapshot ? 'Preview snapshot from ' : 'Updated '}${formatNewsDate(data.updatedAt)} · ${sourceCount} source${sourceCount === 1 ? '' : 's'} available`;
    } catch {
      status.textContent = 'Cybersecurity news feeds are temporarily unavailable. Try again later.';
    } finally {
      refresh.disabled = false;
    }
  }
  refresh.addEventListener('click', () => loadNews(true));
  loadNews();
}

function showHome() {
  title.textContent = 'Datta Guru Tech';
  const logo = createElement('img', 'home-brand');
  logo.src = previewAsset('Logo_Symbol_Transparent.png');
  logo.alt = 'Datta Guru Tech Solution logo';
  content.append(logo);
  addText(content, 'p', 'eyebrow', 'DATTA GURU TECH SOLUTION');
  addText(content, 'h1', 'hero-title', 'Technology support for your business');
  addText(content, 'p', 'hero-summary', 'Practical IT infrastructure, cybersecurity advisory, governance, cloud, and support services.');
  addAction(content, 'Explore services', 'See what we do and how each service can help.', 'tab', 'services');
  addAction(content, 'Request a consultation', 'Tell our team about your requirements.', 'tab', 'contact');
  addPanel(content, 'Our approach', 'We understand your requirements, agree a clear scope, and coordinate practical work with your team. Deliverables, timelines, and service expectations are confirmed in writing.');
}

function showServices() {
  title.textContent = selectedService === null ? 'Our Services' : selectedService.name;
  if (selectedService === null) {
    addText(content, 'p', 'section-intro', 'Explore each service to understand its scope, value, and approach.');
    services.forEach((service, index) => addAction(content, service.name, service.what, 'service', index));
    return;
  }

  addPanel(content, 'What it is', selectedService.what);
  addPanel(content, 'Why it matters', selectedService.why);
  addPanel(content, 'How it works', selectedService.how);
  addText(content, 'p', 'preview-note', 'Deliverables, access, timelines, and service expectations are agreed before work begins.');
  addAction(content, '← All services', 'Return to the service list.', 'all-services');
  addAction(content, 'Request a consultation', 'Contact the team about this service.', 'tab', 'contact');
}

function showCompany() {
  title.textContent = 'Company';
  addText(content, 'h1', 'page-title', 'Our Company & Leadership');
  addPanel(content, 'About us', 'Datta Guru Tech Solution supports organizations with IT infrastructure, cybersecurity advisory, governance, cloud, and technical support services.');
  addPanel(content, 'Founder', 'Shashank Deshpande has 15+ years of experience supporting enterprise systems and SAP environments, including network administration, system hardening, and vulnerability-management planning.');
  addPanel(content, 'Our approach', 'Practical engineering, security-conscious delivery, and clear written agreement on responsibilities, timelines, service levels, and costs.');
  addPanel(content, 'Office', '407/408, A-Wing, Sagar Tech Plaza, Andheri Kurla Road, Sakinaka, Andheri (East), Mumbai 400072');
}

function showMore() {
  title.textContent = morePage || 'More';
  if (morePage === 'FAQs') {
    addText(content, 'h1', 'page-title', 'Frequently Asked Questions');
    faqs.forEach(([question, answer]) => {
      const details = createElement('details', 'faq-card');
      addText(details, 'summary', '', question);
      addText(details, 'p', '', answer);
      content.append(details);
    });
    addAction(content, '← More', 'Return to the More menu.', 'more-home');
    return;
  }
  if (morePage === 'Client Reviews') {
    addText(content, 'h1', 'page-title', 'Client Reviews');
    addPanel(content, 'Approved reviews', 'Approved reviews are loaded from the live website when the app is configured. This preview does not use or invent sample testimonials.');
    return;
  }
  if (morePage === 'Privacy Notice') {
    addText(content, 'h1', 'page-title', 'Privacy Notice');
    addPanel(content, 'Consultation enquiries', 'The consultation form collects the details you provide so the team can respond to your enquiry. Do not include passwords or sensitive system details.');
    addPanel(content, 'Your information', 'Enquiry details are handled as described in the website privacy notice. Consent is requested before submission.');
    const link = createElement('a', 'primary-action', 'Read full privacy notice ↗');
    link.href = generatedPreview ? 'privacy.html' : '../../../public/privacy.html';
    link.target = '_blank';
    link.rel = 'noopener noreferrer';
    content.append(link);
    return;
  }
  if (morePage === 'Mobile Security') {
    addText(content, 'h1', 'page-title', 'Mobile Security');
    const isAndroid = document.documentElement.dataset.platform === 'android';
    addText(content, 'p', 'section-intro', 'Free, platform-provided security guidance');
    addPanel(content, 'Free file safety scanner', 'Choose one or more files to calculate SHA-256 fingerprints and receive basic file-type warnings. Silver keeps the results in this session. This preview does not scan every installed app or prove that a file is safe.');
    const fileInput = createElement('input', 'file-scanner-input');
    fileInput.type = 'file';
    fileInput.multiple = true;
    fileInput.accept = '*/*';
    fileInput.setAttribute('aria-label', 'Choose one or more files to scan');
    content.append(fileInput);
    const scanStatus = addText(content, 'p', 'preview-note', 'No file selected.');
    const exportButton = createElement('button', 'primary-action', 'Export Gold scan report');
    exportButton.type = 'button';
    exportButton.disabled = true;
    content.append(exportButton);
    let latestReport = '';
    fileInput.addEventListener('change', async () => {
      const files = [...(fileInput.files || [])];
      if (!files.length) return;
      scanStatus.textContent = `Scanning ${files.length} file${files.length === 1 ? '' : 's'}…`;
      try {
        const reports = await Promise.all(files.map(async (file) => {
          const digest = await crypto.subtle.digest('SHA-256', await file.arrayBuffer());
          const hash = [...new Uint8Array(digest)].map((byte) => byte.toString(16).padStart(2, '0')).join('');
          const risky = /\.(apk|exe|msi|bat|cmd|scr|js|vbs|ps1|jar|dmg|pkg|sh|docm|xlsm)$/i.test(file.name);
          return `${file.name} · ${file.size} bytes · SHA-256 ${hash}${risky ? ' · Review: executable or active-content file type.' : ' · No local warning.'}`;
        }));
        latestReport = `Datta Guru Tech file scan report\n\n${reports.join('\n')}\n\nThis is not a malware verdict.`;
        exportButton.disabled = false;
        scanStatus.textContent = `${files.length} file${files.length === 1 ? '' : 's'} checked.\n${reports.join('\n')}`;
      } catch {
        scanStatus.textContent = 'The selected file could not be scanned in this preview.';
      }
    });
    exportButton.addEventListener('click', () => {
      if (!latestReport) return;
      const blob = new Blob([latestReport], { type: 'text/plain' });
      const link = document.createElement('a');
      link.href = URL.createObjectURL(blob);
      link.download = 'datta-guru-mobile-security-report.txt';
      link.click();
      URL.revokeObjectURL(link.href);
    });
    const supportLink = createElement('a', 'primary-action', 'Platinum organization support ↗');
    supportLink.href = generatedPreview ? 'contact.html#enquiry' : '../../../public/contact.html#enquiry';
    supportLink.target = '_blank';
    supportLink.rel = 'noopener noreferrer';
    content.append(supportLink);
    if (isAndroid) {
      addPanel(content, 'Free check with Google Play Protect', 'Google Play Protect checks apps when installed and periodically scans Android devices. This app opens Google Play only; it cannot start or read Play Protect scan results.');
      addPanel(content, 'Run a scan', 'In Google Play, tap your profile picture → Play Protect → Scan. Review any warnings in Play Protect and follow Google’s instructions. Keep Play Protect enabled.');
      const helpLink = createElement('a', 'primary-action', 'Google Play Protect help ↗');
      helpLink.href = 'https://support.google.com/googleplay/answer/2812853?hl=en';
      helpLink.target = '_blank';
      helpLink.rel = 'noopener noreferrer';
      content.append(helpLink);
      addPanel(content, 'Scanning limits', 'Android restricts access to other apps and their private files. This app does not inspect installed apps or claim a clean scan result; Google Play Protect performs the device check.');
    } else {
      addPanel(content, 'Free built-in iPhone protection', 'iOS includes system security protections, but third-party apps cannot inspect other installed apps or run an antivirus scan across the device. This app cannot see or report your iPhone’s security status.');
      addPanel(content, 'Review device settings', 'Install the latest iOS updates in Settings → General → Software Update. Review Settings → General → VPN & Device Management for configuration profiles you do not recognize. On organization-managed devices, ask your administrator before changing a profile.');
      const helpLink = createElement('a', 'primary-action', 'Apple Platform Security guide ↗');
      helpLink.href = 'https://support.apple.com/guide/security/welcome/web';
      helpLink.target = '_blank';
      helpLink.rel = 'noopener noreferrer';
      content.append(helpLink);
    }
    securityTiers.forEach(([name, features]) => {
      const card = createElement('article', 'tier-card');
      addText(card, 'h2', '', name);
      const list = createElement('ul');
      features.forEach((feature) => addText(list, 'li', '', feature));
      card.append(list);
      addText(card, 'p', 'tier-status', name === 'Basic' ? 'Available now · free' : name === 'Platinum' ? 'Organization setup · requires agreed service and backend' : 'Available in this app · local only');
      content.append(card);
    });
    addAction(content, '← More', 'Return to the More menu.', 'more-home');
    return;
  }
  if (morePage === 'Cybersecurity News') {
    showCyberNews();
    return;
  }
  addAction(content, 'Cybersecurity News', 'Read current security updates from around the world.', 'more-page', 'Cybersecurity News');
  addAction(content, 'Mobile Security', 'Use local file checks, batch history, report export, and organization support guidance.', 'more-page', 'Mobile Security');
  addAction(content, 'Frequently Asked Questions', 'Answers about projects, service levels, and engagement.', 'more-page', 'FAQs');
  addAction(content, 'Client Reviews', 'Read reviews approved for publication.', 'more-page', 'Client Reviews');
  addAction(content, 'Privacy Notice', 'Review how consultation enquiries are handled.', 'privacy');
}

function showContact() {
  title.textContent = 'Contact';
  addText(content, 'h1', 'page-title', 'Request a Consultation');
  addPanel(content, 'Website form', 'The native app opens the website consultation form so your request uses the site’s existing secure submission flow.');
  const link = createElement('a', 'primary-action', 'Open website contact page ↗');
  link.href = generatedPreview ? 'contact.html#enquiry' : '../../../public/contact.html#enquiry';
  link.target = '_blank';
  link.rel = 'noopener noreferrer';
  content.append(link);
  addText(content, 'p', 'preview-note', 'The in-app browser preview does not submit enquiries.');
}

function render() {
  content.replaceChildren();
  tabs.forEach((tab) => {
    const selected = tab.dataset.tab === activeTab;
    tab.setAttribute('aria-current', selected ? 'page' : 'false');
    tab.classList.toggle('is-active', selected);
  });
  if (activeTab === 'home') showHome();
  if (activeTab === 'services') showServices();
  if (activeTab === 'company') showCompany();
  if (activeTab === 'more') showMore();
  if (activeTab === 'contact') showContact();
  content.scrollTop = 0;
}

document.querySelector('.app-tabs').addEventListener('click', (event) => {
  const tab = event.target.closest('[data-tab]');
  if (!tab) return;
  activeTab = tab.dataset.tab;
  selectedService = null;
  morePage = null;
  render();
});

content.addEventListener('click', (event) => {
  const action = event.target.closest('[data-action]');
  if (!action) return;
  if (action.dataset.action === 'tab') {
    activeTab = action.dataset.value;
    selectedService = null;
    morePage = null;
  } else if (action.dataset.action === 'service') {
    selectedService = services[Number(action.dataset.value)];
  } else if (action.dataset.action === 'all-services') {
    selectedService = null;
  } else if (action.dataset.action === 'more-page') {
    morePage = action.dataset.value;
  } else if (action.dataset.action === 'more-home') {
    morePage = null;
  } else if (action.dataset.action === 'privacy') {
    morePage = 'Privacy Notice';
  }
  render();
});

render();

const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
window.setTimeout(() => {
  splash.classList.add('is-dismissed');
  window.setTimeout(() => splash.remove(), reducedMotion ? 0 : 500);
}, reducedMotion ? 450 : 1_450);
