/* ==========================================================================
   PRANAV RAJ — DEVOPS & CLOUD INFRASTRUCTURE PORTFOLIO
   Pure Vanilla JavaScript Interactive Engine
   ========================================================================== */

(() => {
  'use strict';

  const THEMES = {
    violet: { label: 'Violet', fullLabel: 'Midnight Violet', hex: '#a855f7', rgb: '168, 85, 247' },
    light: { label: 'Light', fullLabel: 'Editorial Light', hex: '#0284c7', rgb: '2, 132, 199' },
    emerald: { label: 'Emerald', fullLabel: 'Matrix Ops Emerald', hex: '#00e59b', rgb: '0, 229, 155' },
    amber: { label: 'Amber', fullLabel: 'Warm Obsidian', hex: '#ffb020', rgb: '255, 176, 32' },
    monochrome: { label: 'Silver', fullLabel: 'Carbon & Silver', hex: '#e4e4e7', rgb: '212, 212, 216' },
    cyan: { label: 'Cyan', fullLabel: 'Cyber Cyan', hex: '#00f0ff', rgb: '0, 240, 255' }
  };

  let currentTheme = 'violet';

  // --------------------------------------------------------------------------
  // 1. Toast Notification Helper
  // --------------------------------------------------------------------------
  const toastContainer = document.getElementById('toast-container');

  function showToast(message) {
    if (!toastContainer) return;
    const toast = document.createElement('div');
    toast.className = 'toast';
    toast.textContent = message;
    toastContainer.appendChild(toast);
    setTimeout(() => {
      toast.style.opacity = '0';
      toast.style.transform = 'translateY(8px)';
      toast.style.transition = 'all 0.2s ease';
      setTimeout(() => toast.remove(), 220);
    }, 2600);
  }

  // --------------------------------------------------------------------------
  // 2. Theme Switcher (Header Dropdown Menu, Footer Menu, Terminal & Palette)
  // --------------------------------------------------------------------------
  const themeButtons = document.querySelectorAll('[data-set-theme]');
  const themeMenu = document.getElementById('theme-menu');
  const themeMenuBtn = document.getElementById('theme-menu-btn');
  const themeDropdown = document.getElementById('theme-menu-dropdown');
  const activeThemeLabel = document.getElementById('active-theme-label');

  function closeThemeDropdown() {
    if (!themeDropdown || !themeMenuBtn) return;
    themeDropdown.hidden = true;
    themeMenuBtn.setAttribute('aria-expanded', 'false');
  }

  function applyTheme(themeName, announce = false) {
    const profile = THEMES[themeName];
    if (!profile) return;
    currentTheme = themeName;
    document.documentElement.setAttribute('data-theme', themeName);
    if (activeThemeLabel) {
      activeThemeLabel.textContent = profile.label;
    }
    themeButtons.forEach((btn) => {
      const isActive = btn.dataset.setTheme === themeName;
      btn.classList.toggle('active', isActive);
      if (btn.getAttribute('role') === 'menuitemradio') {
        btn.setAttribute('aria-checked', String(isActive));
      }
    });
    try {
      localStorage.setItem('pranav_portfolio_theme', themeName);
    } catch (_) {
      // Ignore storage restrictions
    }
    if (announce) {
      showToast(`[THEME] Switched profile -> ${profile.fullLabel}`);
    }
  }

  themeMenuBtn?.addEventListener('click', (e) => {
    e.stopPropagation();
    if (!themeDropdown) return;
    const isOpen = themeDropdown.hidden;
    themeDropdown.hidden = !isOpen;
    themeMenuBtn.setAttribute('aria-expanded', String(isOpen));
  });

  document.addEventListener('click', (e) => {
    if (themeMenu && !themeMenu.contains(e.target)) {
      closeThemeDropdown();
    }
  });

  themeButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      applyTheme(btn.dataset.setTheme, true);
      closeThemeDropdown();
    });
  });

  try {
    const savedTheme = localStorage.getItem('pranav_portfolio_theme');
    if (savedTheme && THEMES[savedTheme]) applyTheme(savedTheme, false);
    else applyTheme('violet', false);
  } catch (_) {
    applyTheme('violet', false);
  }

  // --------------------------------------------------------------------------
  // 3. Ambient Infrastructure Topology Canvas
  // --------------------------------------------------------------------------
  const canvas = document.getElementById('infra-canvas');
  const ctx = canvas ? canvas.getContext('2d') : null;
  let particles = [];
  const mouse = { x: -9999, y: -9999 };

  function resizeCanvas() {
    if (!canvas) return;
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
    const targetCount = Math.min(58, Math.max(24, Math.floor((canvas.width * canvas.height) / 26000)));
    particles = Array.from({ length: targetCount }, () => ({
      x: Math.random() * canvas.width,
      y: Math.random() * canvas.height,
      vx: (Math.random() - 0.5) * 0.42,
      vy: (Math.random() - 0.5) * 0.42,
      r: Math.random() * 1.7 + 1.1
    }));
  }

  function animateCanvas() {
    if (!ctx || !canvas) return;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const rgb = THEMES[currentTheme].rgb;

    for (let i = 0; i < particles.length; i++) {
      const p = particles[i];
      p.x += p.vx;
      p.y += p.vy;

      if (p.x < 0 || p.x > canvas.width) p.vx *= -1;
      if (p.y < 0 || p.y > canvas.height) p.vy *= -1;

      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(${rgb}, 0.55)`;
      ctx.fill();

      // Connect nearby nodes
      for (let j = i + 1; j < particles.length; j++) {
        const q = particles[j];
        const dx = p.x - q.x;
        const dy = p.y - q.y;
        const dist = Math.hypot(dx, dy);
        if (dist < 135) {
          ctx.beginPath();
          ctx.moveTo(p.x, p.y);
          ctx.lineTo(q.x, q.y);
          ctx.strokeStyle = `rgba(${rgb}, ${(1 - dist / 135) * 0.16})`;
          ctx.lineWidth = 1;
          ctx.stroke();
        }
      }

      // Subtle cursor link
      const mdx = p.x - mouse.x;
      const mdy = p.y - mouse.y;
      const mdist = Math.hypot(mdx, mdy);
      if (mdist < 160) {
        ctx.beginPath();
        ctx.moveTo(p.x, p.y);
        ctx.lineTo(mouse.x, mouse.y);
        ctx.strokeStyle = `rgba(${rgb}, ${(1 - mdist / 160) * 0.35})`;
        ctx.lineWidth = 1;
        ctx.stroke();
      }
    }

    requestAnimationFrame(animateCanvas);
  }

  if (canvas && ctx) {
    resizeCanvas();
    animateCanvas();
    window.addEventListener('resize', resizeCanvas);
  }

  // Cursor Glow
  const cursorGlow = document.getElementById('cursor-glow');
  window.addEventListener('mousemove', (e) => {
    mouse.x = e.clientX;
    mouse.y = e.clientY;
    if (cursorGlow) {
      cursorGlow.style.left = `${e.clientX}px`;
      cursorGlow.style.top = `${e.clientY}px`;
    }
  });

  // --------------------------------------------------------------------------
  // 4. Opening Fade-Up, Hero Flow-Up, Scroll Progress & Active Nav
  // --------------------------------------------------------------------------
  const scrollBar = document.getElementById('scroll-progress');
  const navLinks = document.querySelectorAll('.nav-link');
  const sections = document.querySelectorAll('main section[id]');
  const mobileBtn = document.getElementById('mobile-menu-btn');
  const mainNav = document.getElementById('main-nav');
  const topHeader = document.getElementById('top-header');
  const openingStage = document.getElementById('opening');
  const openingName = document.getElementById('opening-name');
  const heroSection = document.getElementById('hero');
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  if (!window.location.hash) {
    if ('scrollRestoration' in history) {
      history.scrollRestoration = 'manual';
    }
    const prevBehavior = document.documentElement.style.scrollBehavior;
    document.documentElement.style.scrollBehavior = 'auto';
    window.scrollTo(0, 0);
    document.documentElement.style.scrollBehavior = prevBehavior;
  }

  let targetScrollY = window.scrollY;
  let smoothScrollY = window.scrollY;
  let openAnimFrame = null;

  function renderOpeningScroll() {
    if (prefersReducedMotion || !openingName) {
      openAnimFrame = null;
      return;
    }

    smoothScrollY += (targetScrollY - smoothScrollY) * 0.16;
    if (Math.abs(targetScrollY - smoothScrollY) < 0.35) {
      smoothScrollY = targetScrollY;
    }

    const vh = window.innerHeight || 800;
    const fadeDistance = Math.max(240, vh * 0.48);
    const progress = Math.min(1, Math.max(0, smoothScrollY / fadeDistance));
    const eased = 1 - Math.pow(1 - progress, 2.2);

    openingName.style.setProperty('--open-opacity', (1 - eased).toFixed(3));
    openingName.style.setProperty('--open-y', `${(-progress * 115).toFixed(1)}px`);
    openingName.style.setProperty('--open-scale', (1 - progress * 0.08).toFixed(4));

    if (Math.abs(targetScrollY - smoothScrollY) > 0.35) {
      openAnimFrame = requestAnimationFrame(renderOpeningScroll);
    } else {
      openAnimFrame = null;
    }
  }

  function handleScroll() {
    const scrollTop = window.scrollY;
    targetScrollY = scrollTop;

    if (!prefersReducedMotion && openingName && !openAnimFrame) {
      openAnimFrame = requestAnimationFrame(renderOpeningScroll);
    }

    const vh = window.innerHeight || 800;
    const showHeader = scrollTop > Math.min(300, vh * 0.36);
    if (topHeader) {
      topHeader.classList.toggle('is-visible', showHeader);
    }
    if (!showHeader) {
      closeThemeDropdown();
      if (mainNav?.classList.contains('open')) {
        mainNav.classList.remove('open');
        mobileBtn?.setAttribute('aria-expanded', 'false');
      }
    }

    if (heroSection) {
      const heroRect = heroSection.getBoundingClientRect();
      if (prefersReducedMotion || heroRect.top < vh * 0.76) {
        heroSection.classList.add('details-visible');
        heroSection.querySelectorAll('.metric-val[data-count]').forEach(animateCounter);
      } else if (scrollTop <= 16) {
        heroSection.classList.remove('details-visible');
      }
    }

    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
    const pct = docHeight > 0 ? Math.min(100, (scrollTop / docHeight) * 100) : 0;
    if (scrollBar) scrollBar.style.width = `${pct}%`;

    let activeId = '';
    sections.forEach((sec) => {
      const top = sec.offsetTop - 150;
      if (scrollTop >= top) activeId = sec.id;
    });

    navLinks.forEach((link) => {
      link.classList.toggle('active', link.getAttribute('href') === `#${activeId}`);
    });
  }

  window.addEventListener('scroll', handleScroll, { passive: true });
  window.addEventListener('resize', () => {
    targetScrollY = window.scrollY;
    renderOpeningScroll();
    handleScroll();
  });

  if (mobileBtn && mainNav) {
    mobileBtn.addEventListener('click', () => {
      const isOpen = mainNav.classList.toggle('open');
      mobileBtn.setAttribute('aria-expanded', String(isOpen));
    });

    navLinks.forEach((link) => {
      link.addEventListener('click', () => {
        mainNav.classList.remove('open');
        mobileBtn.setAttribute('aria-expanded', 'false');
      });
    });
  }

  // --------------------------------------------------------------------------
  // 5. Live IST Clock & Session Uptime
  // --------------------------------------------------------------------------
  const liveClockEl = document.getElementById('live-clock');
  const uptimeEl = document.getElementById('session-uptime');
  const startTime = Date.now();

  function updateTelemetryClock() {
    if (liveClockEl) {
      const now = new Date();
      liveClockEl.textContent = now.toLocaleTimeString('en-IN', {
        timeZone: 'Asia/Kolkata',
        hour12: false
      });
    }
    if (uptimeEl) {
      const secs = Math.floor((Date.now() - startTime) / 1000);
      const mins = String(Math.floor(secs / 60)).padStart(2, '0');
      const rem = String(secs % 60).padStart(2, '0');
      uptimeEl.textContent = `${mins}m ${rem}s`;
    }
  }

  updateTelemetryClock();
  setInterval(updateTelemetryClock, 1000);

  // --------------------------------------------------------------------------
  // 6. Scroll Reveal & Metric Counters
  // --------------------------------------------------------------------------
  const revealEls = document.querySelectorAll('.reveal');
  const counterEls = document.querySelectorAll('.metric-val[data-count]');
  const countersStarted = new Set();

  function animateCounter(el) {
    if (countersStarted.has(el)) return;
    countersStarted.add(el);
    const target = Number(el.dataset.count || 0);
    const duration = 900;
    const t0 = performance.now();

    function step(now) {
      const progress = Math.min(1, (now - t0) / duration);
      const eased = 1 - Math.pow(1 - progress, 3);
      el.textContent = Math.round(eased * target);
      if (progress < 1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  }

  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('in-view');
            entry.target.querySelectorAll('.metric-val[data-count]').forEach(animateCounter);
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.14 }
    );

    revealEls.forEach((el) => observer.observe(el));
    counterEls.forEach((el) => {
      const rect = el.getBoundingClientRect();
      if (rect.top < window.innerHeight) animateCounter(el);
    });
  } else {
    revealEls.forEach((el) => el.classList.add('in-view'));
    counterEls.forEach(animateCounter);
  }

  // Run initial scroll choreography after counter helpers are initialized
  renderOpeningScroll();
  handleScroll();

  // --------------------------------------------------------------------------
  // 7. Hero Typing Role Rotator
  // --------------------------------------------------------------------------
  const typingRoleEl = document.getElementById('typing-role');
  const roles = [
    'Aspiring DevOps & Cloud Infrastructure Engineer',
    'Linux Administration & Shell Automation Builder',
    'Git, GitHub Actions & CI/CD Workflow Practitioner',
    'Real-Time Telemetry & Fault-Tolerance Enthusiast'
  ];

  let roleIdx = 0;
  let charIdx = 0;
  let isDeleting = false;

  function tickRole() {
    if (!typingRoleEl) return;
    const current = roles[roleIdx];
    if (!isDeleting) {
      charIdx++;
      typingRoleEl.textContent = current.slice(0, charIdx);
      if (charIdx === current.length) {
        isDeleting = true;
        setTimeout(tickRole, 1900);
        return;
      }
      setTimeout(tickRole, 45);
    } else {
      charIdx--;
      typingRoleEl.textContent = current.slice(0, charIdx);
      if (charIdx === 0) {
        isDeleting = false;
        roleIdx = (roleIdx + 1) % roles.length;
        setTimeout(tickRole, 320);
        return;
      }
      setTimeout(tickRole, 24);
    }
  }
  tickRole();

  // --------------------------------------------------------------------------
  // 8. Interactive DevOps CLI Terminal
  // --------------------------------------------------------------------------
  const termOutput = document.getElementById('terminal-output');
  const termForm = document.getElementById('terminal-form');
  const termInput = document.getElementById('terminal-input');
  const termClearBtn = document.getElementById('terminal-clear-btn');
  const quickCmdChips = document.querySelectorAll('.cmd-chip');

  const cmdHistory = [];
  let historyPtr = -1;

  const COMMANDS_LIST = [
    'help', 'whoami', 'neofetch', 'ls', 'ls skills/', 'cat indonav.yaml',
    'git log', 'certs', 'contact', 'ping pranav', 'deploy', 'theme', 'clear'
  ];

  function appendTermLine(text, cls = '') {
    if (!termOutput) return;
    const div = document.createElement('div');
    div.className = `term-line ${cls}`.trim();
    div.textContent = text;
    termOutput.appendChild(div);
    termOutput.scrollTop = termOutput.scrollHeight;
  }

  function bootTerminal() {
    if (!termOutput) return;
    termOutput.innerHTML = '';
    appendTermLine('[init] Booting pranav-devops-node (Linux x86_64)...', 'muted');
    appendTermLine('[ok]   Loaded profile: Pranav Raj — Kochi, Kerala', 'ok');
    appendTermLine('[ok]   Modules active: AWS/Cloud, Linux, Git/CI, Python/SQL', 'ok');
    appendTermLine('Type "help" or click a quick command chip below.', 'accent');
  }

  function runTerminalCommand(raw) {
    const trimmed = raw.trim();
    if (!trimmed) return;
    cmdHistory.unshift(trimmed);
    historyPtr = -1;

    appendTermLine(`pranav@devops:~$ ${trimmed}`, 'cmd');

    const lower = trimmed.toLowerCase();
    const parts = lower.split(/\s+/);

    if (lower === 'clear') {
      termOutput.innerHTML = '';
      return;
    }

    if (lower === 'help') {
      appendTermLine('Available commands:', 'accent');
      appendTermLine('  whoami           -> Engineer summary & focus');
      appendTermLine('  neofetch         -> System & stack snapshot');
      appendTermLine('  ls skills/       -> List DevOps & cloud competencies');
      appendTermLine('  cat indonav.yaml -> Inspect flagship project manifest');
      appendTermLine('  git log          -> View infrastructure experience log');
      appendTermLine('  certs            -> List certifications & simulations');
      appendTermLine('  contact          -> Show email, phone, GitHub & LinkedIn');
      appendTermLine('  deploy           -> Trigger CI/CD pipeline simulation');
      appendTermLine('  ping pranav      -> Check availability latency');
      appendTermLine('  theme <name>     -> violet | light | emerald | amber | monochrome | cyan');
      appendTermLine('  clear            -> Clear terminal output');
      return;
    }

    if (lower === 'whoami') {
      appendTermLine('Pranav Raj | B.Tech ECE (2026), TocH Institute of Science & Tech', 'ok');
      appendTermLine('Role   : Aspiring DevOps & Cloud Infrastructure Engineer');
      appendTermLine('Focus  : DevOps Lifecycle, AWS/Azure/GCP, Linux Admin, Git/CI, Python/Bash');
      appendTermLine('Ops    : KSEB 110 KV Substation telemetry & fault-tolerance discipline');
      return;
    }

    if (lower === 'neofetch') {
      appendTermLine('  ____  ____    PRANAV RAJ @ kochi-prod-01', 'accent');
      appendTermLine(' |  _ \\|  _ \\   -----------------------------', 'accent');
      appendTermLine(' | |_) | |_) |  OS      : Linux / Cloud Infra');
      appendTermLine(' |  __/|  _ <   Training: Zoople DevOps + AI (4/4 Core Modules)');
      appendTermLine(' |_|   |_| \\_\\  Cloud   : AWS, Azure/GCP, Render, Firebase');
      appendTermLine('                VCS/CI  : Git, GitHub Actions, GitLab CI');
      appendTermLine('                Scripts : Python, Bash, SQL (MySQL), C');
      return;
    }

    if (lower === 'ls' || lower === 'ls skills/' || lower === 'skills') {
      appendTermLine('drwxr-xr-x  cloud-devops/   [AWS, IaaS/PaaS/SaaS, Containers, Render]', 'ok');
      appendTermLine('drwxr-xr-x  linux-admin/    [FS, Perms, Cron, SSH, Networking, Logs]', 'ok');
      appendTermLine('drwxr-xr-x  git-workflows/  [GitFlow, Trunk-Based, GitHub Actions, GitLab CI]', 'ok');
      appendTermLine('drwxr-xr-x  scripting-db/   [Python Automation, Bash, MySQL, Firebase]', 'ok');
      return;
    }

    if (lower === 'cat indonav.yaml' || lower === 'indonav') {
      appendTermLine('project: INDONAV — Hospital Indoor Navigation & Telemetry', 'accent');
      appendTermLine('stack:   Firebase Realtime DB + Android Studio + IMU/PDR Sensors');
      appendTermLine('status:  Real-time coordinate sync & GPS-denied tracking active', 'ok');
      return;
    }

    if (lower === 'git log' || lower === 'experience') {
      appendTermLine('* 2023-06 [KSEB 110 KV Substation] Engineering Intern — Control room telemetry', 'ok');
      appendTermLine('* 2023-05 [Leela Electricals] Technical Intern — 1-ph & 3-ph distribution tests', 'ok');
      appendTermLine('* [Lauritz & Knudsen] Industrial Automation & Systems Intern — Ooty', 'ok');
      return;
    }

    if (lower === 'certs') {
      appendTermLine('1. DevOps Engineering with AI — Zoople Technologies (Modules 1-4 Done)', 'ok');
      appendTermLine('2. Advanced Python Certificate — TocH Institute of Science & Tech');
      appendTermLine('3. Data Science Essentials — IIIT Kottayam');
      appendTermLine('4. GenAI Data Analytics Simulation — TATA (Forage)');
      appendTermLine('5. Data Analytics Job Simulation — Deloitte (Forage)');
      appendTermLine('6. Solar Supervisor Certification — Tata Power Skill Dev. Institute');
      return;
    }

    if (lower === 'contact') {
      appendTermLine('Email   : rpranav462@gmail.com', 'accent');
      appendTermLine('Phone   : +91-7012358490');
      appendTermLine('GitHub  : github.com/PranavRj624');
      appendTermLine('LinkedIn: linkedin.com/in/pranavr624');
      appendTermLine('Location: Kochi, Kerala, India');
      return;
    }

    if (lower === 'ping pranav') {
      appendTermLine('PING pranav.kochi.in (127.0.0.1): 56 data bytes', 'muted');
      appendTermLine('64 bytes: icmp_seq=1 ttl=64 time=12.4 ms [AVAILABLE FOR ROLES]', 'ok');
      appendTermLine('64 bytes: icmp_seq=2 ttl=64 time=11.8 ms [READY TO DEPLOY]', 'ok');
      return;
    }

    if (lower === 'deploy') {
      appendTermLine('[trigger] Scrolling to CI/CD Pipeline & starting runner...', 'accent');
      document.getElementById('pipeline')?.scrollIntoView({ behavior: 'smooth' });
      setTimeout(runPipelineSimulation, 450);
      return;
    }

    if (parts[0] === 'theme') {
      const target = parts[1];
      if (target && THEMES[target]) {
        applyTheme(target, true);
        appendTermLine(`[ok] Theme switched to "${THEMES[target].fullLabel}".`, 'ok');
      } else {
        appendTermLine('Usage: theme <violet|light|emerald|amber|monochrome|cyan>', 'warn');
      }
      return;
    }

    appendTermLine(`bash: ${trimmed}: command not found. Type "help" for options.`, 'warn');
  }

  if (termForm && termInput) {
    bootTerminal();

    termForm.addEventListener('submit', (e) => {
      e.preventDefault();
      runTerminalCommand(termInput.value);
      termInput.value = '';
    });

    termInput.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowUp') {
        e.preventDefault();
        if (historyPtr < cmdHistory.length - 1) {
          historyPtr++;
          termInput.value = cmdHistory[historyPtr];
        }
      } else if (e.key === 'ArrowDown') {
        e.preventDefault();
        if (historyPtr > 0) {
          historyPtr--;
          termInput.value = cmdHistory[historyPtr];
        } else {
          historyPtr = -1;
          termInput.value = '';
        }
      } else if (e.key === 'Tab') {
        e.preventDefault();
        const val = termInput.value.trim().toLowerCase();
        if (!val) return;
        const match = COMMANDS_LIST.find((c) => c.startsWith(val));
        if (match) termInput.value = match;
      }
    });
  }

  if (termClearBtn) {
    termClearBtn.addEventListener('click', () => {
      if (termOutput) termOutput.innerHTML = '';
      appendTermLine('[cleared] Terminal buffer reset. Type "help" to continue.', 'muted');
    });
  }

  quickCmdChips.forEach((chip) => {
    chip.addEventListener('click', () => {
      runTerminalCommand(chip.dataset.cmd || '');
      termInput?.focus();
    });
  });

  // --------------------------------------------------------------------------
  // 9. Interactive CI/CD Pipeline Visualizer
  // --------------------------------------------------------------------------
  const pipelineStagesData = [
    {
      title: '01. Source Control & Collaboration',
      desc: 'Structured branching strategies (GitFlow & Trunk-Based Development), clean commit history management, rebasing, and repository workflows across GitHub, GitLab, and Bitbucket.',
      tags: ['git init/clone/rebase', 'GitFlow', 'Trunk-Based Dev', 'GitHub', 'GitLab / Bitbucket'],
      log: '[01 Source] Checking out branch main... Verified clean GitFlow history & PR checks.'
    },
    {
      title: '02. Linux System & Shell Hardening',
      desc: 'Linux filesystem governance, user/group permission policies, SSH remote access, process monitoring, cron task scheduling, and log diagnostics.',
      tags: ['Linux FS & Perms', 'Bash Scripting', 'SSH Access', 'Cron Scheduling', 'Log Troubleshooting'],
      log: '[02 Linux] Validating shell scripts, cron schedules & SSH permission boundaries... OK.'
    },
    {
      title: '03. Automation Scripting & CI Checks',
      desc: 'Automated workflow scripts in Python and Bash, MySQL database schema checks, and continuous integration trigger pipelines using GitHub Actions & GitLab CI basics.',
      tags: ['Python Automation', 'GitHub Actions', 'GitLab CI Basics', 'MySQL (SQL)', 'Data Cleaning'],
      log: '[03 CI] Running Python automation checks & GitHub Actions workflow validation... PASS.'
    },
    {
      title: '04. Cloud Infrastructure & Deployment',
      desc: 'Cloud service modeling (IaaS, PaaS, SaaS), virtualization vs. containers vs. serverless architecture, AWS core resource setup, Azure/GCP awareness, and Render cloud hosting.',
      tags: ['AWS Core Services', 'Azure & GCP Overview', 'Render Hosting', 'Containers vs Serverless', 'IaaS / PaaS / SaaS'],
      log: '[04 Cloud] Provisioning cloud environment (AWS / Render) & verifying health probe... 200 OK.'
    },
    {
      title: '05. Real-Time Telemetry & SRE Reliability',
      desc: 'Live state synchronization via Firebase Realtime Database and control-room fault-tolerance discipline honed at a 110 KV power substation.',
      tags: ['Firebase Realtime DB', 'Live Telemetry', 'Fault-Tolerance', 'Incident Mitigation', 'Uptime Discipline'],
      log: '[05 SRE] Telemetry stream active (RTT 18ms). Deployment healthy & fault-tolerant.'
    }
  ];

  const stageBtns = document.querySelectorAll('.stage-node');
  const connectors = document.querySelectorAll('.stage-connector');
  const inspectorTitle = document.getElementById('inspector-title');
  const inspectorDesc = document.getElementById('inspector-desc');
  const inspectorTags = document.getElementById('inspector-tags');
  const triggerPipelineBtn = document.getElementById('trigger-pipeline-btn');
  const heroRunPipelineBtn = document.getElementById('hero-run-pipeline-btn');
  const pipelineLogs = document.getElementById('pipeline-logs');
  const pipelineStatusBadge = document.getElementById('pipeline-status-badge');
  const logsTimerEl = document.getElementById('logs-timer');

  let pipelineRunning = false;

  function selectPipelineStage(index) {
    const data = pipelineStagesData[index];
    if (!data) return;
    stageBtns.forEach((btn, idx) => btn.classList.toggle('active', idx === index));
    if (inspectorTitle) inspectorTitle.textContent = data.title;
    if (inspectorDesc) inspectorDesc.textContent = data.desc;
    if (inspectorTags) {
      inspectorTags.innerHTML = data.tags.map((t) => `<span>${t}</span>`).join('');
    }
  }

  stageBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const idx = Number(btn.dataset.stage || 0);
      selectPipelineStage(idx);
    });
  });

  function runPipelineSimulation() {
    if (pipelineRunning) return;
    pipelineRunning = true;

    if (triggerPipelineBtn) triggerPipelineBtn.disabled = true;
    if (pipelineStatusBadge) {
      pipelineStatusBadge.innerHTML = 'status: <strong class="status-running">RUNNING</strong>';
    }
    if (pipelineLogs) pipelineLogs.textContent = '[runner] Starting automated CI/CD workflow on ubuntu-latest...\n';

    stageBtns.forEach((btn, i) => {
      btn.classList.remove('passed');
      const led = document.getElementById(`led-${i}`);
      if (led) led.className = 'stage-led';
    });
    connectors.forEach((c) => c.classList.remove('flowing'));

    const tStart = performance.now();
    const timerInterval = setInterval(() => {
      if (logsTimerEl) {
        logsTimerEl.textContent = `${((performance.now() - tStart) / 1000).toFixed(2)}s`;
      }
    }, 60);

    let step = 0;

    function executeStep() {
      if (step >= pipelineStagesData.length) {
        clearInterval(timerInterval);
        connectors.forEach((c) => c.classList.remove('flowing'));
        if (pipelineStatusBadge) {
          pipelineStatusBadge.innerHTML = 'status: <strong class="status-success">PASSED (100%)</strong>';
        }
        if (pipelineLogs) {
          pipelineLogs.textContent += '\n[done] All 5 pipeline stages succeeded. Production node healthy!';
          pipelineLogs.scrollTop = pipelineLogs.scrollHeight;
        }
        if (triggerPipelineBtn) triggerPipelineBtn.disabled = false;
        pipelineRunning = false;
        showToast('[CI/CD] Pipeline run completed — all 5 stages passed!');
        return;
      }

      selectPipelineStage(step);
      const led = document.getElementById(`led-${step}`);
      if (led) led.className = 'stage-led running';
      if (step > 0 && connectors[step - 1]) {
        connectors[step - 1].classList.add('flowing');
      }

      if (pipelineLogs) {
        pipelineLogs.textContent += `> Executing stage 0${step + 1}...\n`;
        pipelineLogs.scrollTop = pipelineLogs.scrollHeight;
      }

      setTimeout(() => {
        if (led) led.className = 'stage-led done';
        stageBtns[step].classList.add('passed');
        if (pipelineLogs) {
          pipelineLogs.textContent += `  ${pipelineStagesData[step].log}\n`;
          pipelineLogs.scrollTop = pipelineLogs.scrollHeight;
        }
        step++;
        executeStep();
      }, 650);
    }

    executeStep();
  }

  triggerPipelineBtn?.addEventListener('click', runPipelineSimulation);
  heroRunPipelineBtn?.addEventListener('click', () => {
    document.getElementById('pipeline')?.scrollIntoView({ behavior: 'smooth' });
    setTimeout(runPipelineSimulation, 420);
  });

  // --------------------------------------------------------------------------
  // 10. Technical Skills Filter Tabs
  // --------------------------------------------------------------------------
  const skillFilterBtns = document.querySelectorAll('.filter-btn');
  const skillCards = document.querySelectorAll('.skill-card');

  skillFilterBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const cat = btn.dataset.skillFilter;
      skillFilterBtns.forEach((b) => b.classList.toggle('active', b === btn));
      skillCards.forEach((card) => {
        const show = cat === 'all' || card.dataset.skillCat === cat;
        card.classList.toggle('is-hidden', !show);
        if (show) card.classList.add('in-view');
      });
    });
  });

  // --------------------------------------------------------------------------
  // 11. INDONAV Live Indoor Telemetry Simulator
  // --------------------------------------------------------------------------
  const simNodeGroup = document.getElementById('sim-node-group');
  const simPathTrace = document.getElementById('sim-path-trace');
  const simCoordsEl = document.getElementById('sim-coords');
  const simHeadingEl = document.getElementById('sim-heading');
  const simLatencyEl = document.getElementById('sim-latency');
  const simToggleBtn = document.getElementById('sim-toggle-btn');
  const zoneBtns = document.querySelectorAll('.zone-btn');

  const zoneRoutes = {
    icu: [
      { x: 55, y: 105, h: '090° E' },
      { x: 145, y: 105, h: '090° E' },
      { x: 245, y: 105, h: '015° N' },
      { x: 298, y: 55, h: '002° N' },
      { x: 245, y: 105, h: '195° S' }
    ],
    opd: [
      { x: 260, y: 158, h: '270° W' },
      { x: 170, y: 158, h: '270° W' },
      { x: 170, y: 105, h: '360° N' },
      { x: 185, y: 52, h: '005° N' },
      { x: 170, y: 105, h: '180° S' }
    ],
    er: [
      { x: 310, y: 162, h: '285° W' },
      { x: 215, y: 162, h: '270° W' },
      { x: 120, y: 162, h: '270° W' },
      { x: 75, y: 155, h: '340° N' },
      { x: 75, y: 55, h: '000° N' }
    ]
  };

  let activeZone = 'icu';
  let routeStep = 0;
  let simRunning = true;

  function stepTelemetry() {
    if (!simRunning || !simNodeGroup) return;
    const pts = zoneRoutes[activeZone];
    const pt = pts[routeStep % pts.length];
    simNodeGroup.setAttribute('transform', `translate(${pt.x}, ${pt.y})`);

    if (simPathTrace) {
      simPathTrace.setAttribute('points', pts.map((p) => `${p.x},${p.y}`).join(' '));
    }
    if (simCoordsEl) {
      simCoordsEl.textContent = `X: ${(pt.x / 10).toFixed(1)}m | Y: ${(pt.y / 10).toFixed(1)}m`;
    }
    if (simHeadingEl) {
      simHeadingEl.textContent = pt.h;
    }
    if (simLatencyEl) {
      const rtt = 14 + Math.floor(Math.random() * 11);
      simLatencyEl.textContent = `${rtt}ms`;
    }

    routeStep++;
  }

  setInterval(stepTelemetry, 1250);
  stepTelemetry();

  zoneBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      activeZone = btn.dataset.zone || 'icu';
      routeStep = 0;
      zoneBtns.forEach((b) => b.classList.toggle('active', b === btn));
      stepTelemetry();
    });
  });

  if (simToggleBtn) {
    simToggleBtn.addEventListener('click', () => {
      simRunning = !simRunning;
      simToggleBtn.textContent = simRunning ? 'Pause Stream' : 'Resume Stream';
      simToggleBtn.classList.toggle('active', simRunning);
    });
  }

  // --------------------------------------------------------------------------
  // 12. Experience Runbook Drawers
  // --------------------------------------------------------------------------
  document.querySelectorAll('.runbook-toggle').forEach((btn) => {
    btn.addEventListener('click', () => {
      const drawer = btn.nextElementSibling;
      if (!drawer) return;
      const isExpanded = btn.getAttribute('aria-expanded') === 'true';
      btn.setAttribute('aria-expanded', String(!isExpanded));
      drawer.hidden = isExpanded;
      btn.querySelector('span').textContent = isExpanded
        ? '+ View DevOps / SRE Transferable Protocol'
        : '- Hide DevOps / SRE Transferable Protocol';
    });
  });

  // --------------------------------------------------------------------------
  // 13. Architecture YAML Modal & Command Palette (Ctrl+K)
  // --------------------------------------------------------------------------
  const yamlModal = document.getElementById('yaml-modal');
  const toggleManifestBtn = document.getElementById('toggle-manifest-btn');
  const yamlModalClose = document.getElementById('yaml-modal-close');

  function openModal(modal) {
    if (!modal) return;
    modal.hidden = false;
    modal.setAttribute('aria-hidden', 'false');
  }

  function closeModal(modal) {
    if (!modal) return;
    modal.hidden = true;
    modal.setAttribute('aria-hidden', 'true');
  }

  toggleManifestBtn?.addEventListener('click', () => openModal(yamlModal));
  yamlModalClose?.addEventListener('click', () => closeModal(yamlModal));
  yamlModal?.addEventListener('click', (e) => {
    if (e.target === yamlModal) closeModal(yamlModal);
  });

  // Command Palette
  const cmdModal = document.getElementById('cmd-modal');
  const cmdPaletteBtn = document.getElementById('cmd-palette-btn');
  const cmdSearchInput = document.getElementById('cmd-search-input');
  const cmdList = document.getElementById('cmd-list');

  const paletteActions = [
    { label: 'Go to CI/CD Pipeline Visualizer', hint: '#pipeline', run: () => document.getElementById('pipeline')?.scrollIntoView({ behavior: 'smooth' }) },
    { label: 'Go to Technical Skills Matrix', hint: '#skills', run: () => document.getElementById('skills')?.scrollIntoView({ behavior: 'smooth' }) },
    { label: 'Go to INDONAV Telemetry Deployment', hint: '#projects', run: () => document.getElementById('projects')?.scrollIntoView({ behavior: 'smooth' }) },
    { label: 'Go to Engineering Uptime Log', hint: '#experience', run: () => document.getElementById('experience')?.scrollIntoView({ behavior: 'smooth' }) },
    { label: 'Go to Certifications & Education', hint: '#credentials', run: () => document.getElementById('credentials')?.scrollIntoView({ behavior: 'smooth' }) },
    { label: 'Go to Dispatch / Contact Form', hint: '#contact', run: () => document.getElementById('contact')?.scrollIntoView({ behavior: 'smooth' }) },
    { label: 'Trigger Live CI/CD Pipeline Run', hint: 'action', run: () => { document.getElementById('pipeline')?.scrollIntoView({ behavior: 'smooth' }); setTimeout(runPipelineSimulation, 350); } },
    { label: 'Inspect INDONAV Architecture YAML', hint: 'modal', run: () => openModal(yamlModal) },
    { label: 'Copy Email (rpranav462@gmail.com)', hint: 'clipboard', run: () => copyText('rpranav462@gmail.com') },
    { label: 'Theme: Midnight Violet', hint: 'theme', run: () => applyTheme('violet', true) },
    { label: 'Theme: Editorial Light', hint: 'theme', run: () => applyTheme('light', true) },
    { label: 'Theme: Matrix Ops Emerald', hint: 'theme', run: () => applyTheme('emerald', true) },
    { label: 'Theme: Warm Obsidian (Amber)', hint: 'theme', run: () => applyTheme('amber', true) },
    { label: 'Theme: Carbon & Silver', hint: 'theme', run: () => applyTheme('monochrome', true) },
    { label: 'Theme: Cyber Cyan', hint: 'theme', run: () => applyTheme('cyan', true) }
  ];

  function renderPalette(filter = '') {
    if (!cmdList) return;
    const q = filter.trim().toLowerCase();
    const matched = paletteActions.filter(
      (item) => item.label.toLowerCase().includes(q) || item.hint.toLowerCase().includes(q)
    );
    cmdList.innerHTML = '';
    matched.forEach((item) => {
      const li = document.createElement('li');
      li.className = 'cmd-item';
      li.innerHTML = `<span>${item.label}</span><span class="cmd-hint">${item.hint}</span>`;
      li.addEventListener('click', () => {
        closeModal(cmdModal);
        item.run();
      });
      cmdList.appendChild(li);
    });
  }

  function openCmdPalette() {
    openModal(cmdModal);
    renderPalette('');
    if (cmdSearchInput) {
      cmdSearchInput.value = '';
      setTimeout(() => cmdSearchInput.focus(), 40);
    }
  }

  cmdPaletteBtn?.addEventListener('click', openCmdPalette);
  cmdSearchInput?.addEventListener('input', (e) => renderPalette(e.target.value));
  cmdModal?.addEventListener('click', (e) => {
    if (e.target === cmdModal) closeModal(cmdModal);
  });

  window.addEventListener('keydown', (e) => {
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
      e.preventDefault();
      if (cmdModal && !cmdModal.hidden) closeModal(cmdModal);
      else openCmdPalette();
    } else if (e.key === 'Escape') {
      closeThemeDropdown();
      closeModal(cmdModal);
      closeModal(yamlModal);
    }
  });

  // --------------------------------------------------------------------------
  // 14. Copy to Clipboard & Contact Dispatch Payload Simulator
  // --------------------------------------------------------------------------
  async function copyText(text) {
    try {
      await navigator.clipboard.writeText(text);
      showToast(`[CLIPBOARD] Copied: ${text}`);
    } catch (_) {
      const tmp = document.createElement('textarea');
      tmp.value = text;
      document.body.appendChild(tmp);
      tmp.select();
      document.execCommand('copy');
      tmp.remove();
      showToast(`[CLIPBOARD] Copied: ${text}`);
    }
  }

  document.querySelectorAll('.copy-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      const val = btn.dataset.copy;
      if (val) copyText(val);
    });
  });

  const dispatchForm = document.getElementById('dispatch-form');
  const payloadPreview = document.getElementById('payload-preview');
  const formStatusPill = document.getElementById('form-status-pill');
  const gmailComposeLink = document.getElementById('gmail-compose-link');

  function updateGmailHref() {
    if (!dispatchForm || !gmailComposeLink) return;
    const formData = new FormData(dispatchForm);
    const name = String(formData.get('name') || '').trim();
    const replyEmail = String(formData.get('email') || '').trim();
    const topic = String(formData.get('topic') || 'DevOps / SRE Opportunity').trim();
    const message = String(formData.get('message') || '').trim();

    const subject = topic ? `[Portfolio] ${topic}` : 'DevOps Opportunity for Pranav Raj';
    const bodyLines = [];
    if (message) bodyLines.push(message);
    if (name || replyEmail) {
      bodyLines.push('', `From: ${name || 'Visitor'}${replyEmail ? ` (${replyEmail})` : ''}`);
    }

    const params = new URLSearchParams({
      view: 'cm',
      fs: '1',
      to: 'rpranav462@gmail.com',
      su: subject
    });
    if (bodyLines.length) params.set('body', bodyLines.join('\n'));

    gmailComposeLink.href = `https://mail.google.com/mail/?${params.toString()}`;
  }

  if (dispatchForm) {
    dispatchForm.addEventListener('input', updateGmailHref);
    dispatchForm.addEventListener('change', updateGmailHref);

    dispatchForm.addEventListener('submit', (e) => {
      e.preventDefault();
      updateGmailHref();
      const formData = new FormData(dispatchForm);
      const payload = {
        status: '201 Created (Simulated Dispatch)',
        timestamp: new Date().toISOString(),
        recipient: 'rpranav462@gmail.com',
        sender: {
          name: formData.get('name'),
          email: formData.get('email')
        },
        topic: formData.get('topic'),
        message: formData.get('message')
      };

      if (formStatusPill) formStatusPill.textContent = '201 DISPATCHED';
      if (payloadPreview) {
        payloadPreview.hidden = false;
        payloadPreview.textContent = JSON.stringify(payload, null, 2);
      }
      showToast('[DISPATCH] Payload validated! Click "Open in Gmail" to send directly.');
    });
  }
})();
