// Navigation and progress adapted from Rongsheng Wang's academic-glass.js.
// https://github.com/w-r-s/w-r-s.github.io/blob/main/assets/academic-glass.js
(() => {
  'use strict';
  const get = selector => document.querySelector(selector);
  const root = document.documentElement;
  const links = [...document.querySelectorAll('.glass-nav a[href^="#"]')];
  const indicator = get('.glass-nav-indicator');
  const progress = get('.reading-progress');
  const top = get('#backToTop');
  const theme = get('.theme-toggle');
  const language = get('.language-toggle');
  const dialog = get('#details');
  const panel = get('.dialog-body');
  const papers = [...document.querySelectorAll('#publications article')];
  const filters = [...document.querySelectorAll('[data-filter]')];
  const text = (en, zh) => root.lang === 'en' ? en : zh;
  const save = (key, value) => { try { localStorage.setItem('yh-' + key, value); } catch {} };

  function select(link) {
    links.forEach(item => item === link ? item.setAttribute('aria-current','location') : item.removeAttribute('aria-current'));
    indicator.style.width = link.offsetWidth + 'px';
    indicator.style.transform = 'translateX(' + link.offsetLeft + 'px)';
  }
  let queued = false;
  function update() {
    queued = false;
    const visibleLinks = links.filter(link => link.offsetWidth);
    let active = visibleLinks[0];
    for (const link of visibleLinks) {
      if (get(link.hash).getBoundingClientRect().top <= 135) active = link;
    }
    const max = document.documentElement.scrollHeight - innerHeight;
    if (max > 0 && scrollY >= max - 4) {
      // The final sections can share the same scroll position on tall screens.
      active = visibleLinks.find(link => link.hash === location.hash &&
        get(link.hash).getBoundingClientRect().top >= 88) || visibleLinks.at(-1);
    }
    if (active) select(active);
    progress.style.transform = 'scaleX(' + (max > 0 ? Math.max(0, Math.min(1,scrollY / max)) : 0) + ')';
    top.classList.toggle('visible',scrollY > 460);
  }
  function schedule() { if (!queued) { queued = true; requestAnimationFrame(update); } }
  addEventListener('scroll',schedule,{passive:true});
  addEventListener('resize',schedule);
  document.fonts.ready.then(update);
  function label(element, content) {
    element.setAttribute('aria-label', content);
    element.title = content;
  }
  function localize() {
    document.title = text('Yanji He · 何言基', '何言基 · Yanji He');
    const dark = root.dataset.theme === 'dark';
    label(theme, dark ? text('Switch to light theme','切换至浅色模式') : text('Switch to dark theme','切换至深色模式'));
    theme.setAttribute('aria-pressed', String(dark));
    label(language,text('Switch to Chinese','切换至英文'));
    label(get('.portrait-dock [data-email]'),text('Show email','查看邮箱'));
    label(get('#copy-bio'),text('Copy short bio','复制个人简介'));
    label(get('#close-dialog'),text('Close','关闭'));
    label(top,text('Back to top','回到顶部'));
    get('#tagFilter').setAttribute('aria-label',text('Filter publications','按方向筛选论文'));
    updateExport();
    get('.glass-nav').setAttribute('aria-label',text('Main navigation','主导航'));
    get('.portrait-dock').setAttribute('aria-label',text('Contact and profiles','联系方式与个人资料'));
    papers.forEach(paper => {
      const title = paper.querySelector('h3 span').textContent.split(':')[0];
      label(paper.querySelector('.zoom-figure'),text('Enlarge figure','放大图片')+' · '+title);
    });
    update();
  }
  language.addEventListener('click', () => {
    const anchor = [...document.querySelectorAll('section,article,li')].filter(el => el.offsetWidth && el.getBoundingClientRect().top <= 112).at(-1);
    const oldTop = anchor?.getBoundingClientRect().top;
    root.lang = text('zh-CN','en');
    save('language',root.lang);
    localize();
    if (anchor && scrollY > 120) scrollBy({top:anchor.getBoundingClientRect().top-oldTop,behavior:'instant'});
  });
  theme.addEventListener('click', () => {
    root.dataset.theme = root.dataset.theme === 'dark' ? 'light' : 'dark';
    save('theme',root.dataset.theme);
    localize();
  });
  const matches = (paper, tag) => tag === 'all' || paper.dataset.tags.split(' ').includes(tag);
  function filter(tag) {
    for (const button of filters) button.setAttribute('aria-pressed',String(button.dataset.filter === tag));
    for (const paper of papers) paper.hidden = !matches(paper,tag);
    updateExport();
    schedule();
  }
  filters.forEach(button => {
    const tag = button.dataset.filter;
    const count = document.createElement('span');
    count.className = 'tag-count';
    count.textContent = papers.filter(paper => matches(paper,tag)).length;
    button.append(count);
    button.addEventListener('click', () => {
      filter(tag);
      if (papers.some(p => p.hidden && '#'+p.id === location.hash)) {
        history.replaceState(null,'','#research');
      }
    });
  });
  // Make in-page links and browser history work even after filtering.
  function reveal(hash) {
    if (hash === '#research' && papers.some(paper => paper.hidden)) {
      filter('all');
      return;
    }
    const paper = papers.find(p => '#'+p.id === hash);
    if (paper?.hidden) {
      filter('all');
      paper.scrollIntoView({block:'start'});
    }
  }
  document.querySelectorAll('a[href^="#"]').forEach(link =>
    link.addEventListener('click', event => {
      if (!event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey) reveal(link.hash);
    }));
  addEventListener('hashchange', () => {
    reveal(location.hash);
    schedule();
  });

  function openDialog(title, ...nodes) {
    get('#details-title').textContent = title;
    panel.replaceChildren(...nodes);
    if (!dialog.open) dialog.showModal();
    dialog.scrollTop = 0;
  }
  get('#close-dialog').addEventListener('click', () => dialog.close());
  dialog.addEventListener('close', () => panel.replaceChildren());
  dialog.addEventListener('click',event => {
    const r=dialog.getBoundingClientRect();
    if (event.clientX < r.left || event.clientX > r.right || event.clientY < r.top || event.clientY > r.bottom) dialog.close();
  });
  let feedbackTimer;
  async function copy(content, label, button) {
    try {
      await navigator.clipboard.writeText(content);
      if (button) {
        button.textContent = text('Copied','已复制');
        setTimeout(() => button.textContent = label, 1700);
      } else {
        clearTimeout(feedbackTimer);
        get('#notice').textContent = text(label + ' copied', '已复制' + label);
        feedbackTimer = setTimeout(() => get('#notice').textContent = '', 2000);
      }
    } catch {
      // A local file or a restricted browser can lack clipboard permissions.
      const field = document.createElement('pre');
      field.textContent = content;
      openDialog(text('Select and copy','选中并复制'),field);
      const range = document.createRange();
      range.selectNodeContents(field);
      const sel = getSelection();
      sel.removeAllRanges();
      sel.addRange(range);
    }
  }
  // Only assemble the address on request. Static scrapers see no email or mail link.
  function showEmail(event) {
    event.preventDefault();
    const address = ['eWhlNzIw','Y29ubmVjdC5oa3VzdC1nei5lZHUuY24='].map(part => atob(part)).join('@');
    const link = document.createElement('a');
    link.className = 'email-address';
    link.href = 'mailto:' + address;
    link.textContent = address;
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'copy-text';
    const label = text('Copy email address','复制邮箱地址');
    button.textContent = label;
    button.addEventListener('click', () => copy(address,label,button));
    openDialog(text('Email Yanji He','联系何言基'),link,button);
  }
  document.querySelectorAll('[data-email]').forEach(control => control.addEventListener('click',showEmail));
  get('#copy-bio').addEventListener('click', () => {
    const bio = get('.biography '+text('.en','.zh'));
    const paragraphs = [...bio.querySelectorAll('p')].map(p => p.textContent);
    paragraphs.push(text(
      'Research interests include recursive self-improvement, post-training for long-horizon agents, trustworthy language models and AI for power semiconductor design.',
      '研究方向包括递归自我改进、长程智能体后训练、可信大语言模型和 AI 辅助功率半导体器件设计。'
    ));
    copy(paragraphs.join('\n\n'),text('Bio','个人简介'));
  });

  const records = {
    reach: {key:'he2027reach'},
    interlock: {key:'hao2027interlock'},
    hidden: {key:'he2027hidden'},
    docfollow: {key:'he2026docfollow', pages:'5914--5949', doi:'10.18653/2026.emnlp-main.261'},
    idea: {key:'he2026idea', pages:'40312--40332', doi:'10.18653/v1/2026.findings-acl.2004'},
    tcad: {key:'zhao2026tcad', volume:'69',number:'12',pages:'229405',doi:'10.1007/s11432-025-4974-4'},
    'lm-mixup': {key:'deng2026lmmixup',url:'https://proceedings.colm.cc/paper_files/paper/2026/hash/79f3df7c69042580c3a90b745777e5cd-Abstract-Conference.html'},
    cascadefilter: {key:'he2026cascadefilter',eprint:'2611.08367',archivePrefix:'arXiv',primaryClass:'cs.DB',url:'https://arxiv.org/abs/2611.08367'}
  };
  function bibtex(paper) {
    const { key, ...extra } = records[paper.id];
    const journal = paper.id === 'tcad';
    const title = paper.querySelector('h3 span').textContent;
    const author = paper.querySelector('.publication-authors').textContent.replaceAll('*','').split(', ').map(name => {
      const names = name.split(' ');
      return names.pop()+', '+names.join(' ');
    }).join(' and ');
    const venue = paper.dataset.book ? {[journal ? 'journal' : 'booktitle']:paper.dataset.book} : {};
    const fields = {title:'{'+title+'}',author,...venue,year:paper.dataset.year,...extra};
    const lines = Object.entries(fields).map(([k,v])=>'  '+k+' = {'+v+'}');
    const type = extra.eprint ? 'misc' : journal ? 'article' : 'inproceedings';
    return '@' + type + '{' + key + ',\n' + lines.join(',\n') + '\n}';
  }
  function updateExport() {
    const link = get('#export-bibtex');
    const entries = papers.filter(paper => !paper.hidden).map(bibtex);
    const count = entries.length;
    link.href = 'data:application/x-bibtex;charset=utf-8,' + encodeURIComponent(entries.join('\n\n') + '\n');
    get('#export-count').textContent = '(' + count + ')';
    label(link, text('Download BibTeX for ' + count + (count === 1 ? ' paper' : ' papers'),
      '下载当前 ' + count + ' 篇论文的 BibTeX'));
  }
  papers.forEach(paper => {
    const figure = paper.querySelector('.zoom-figure');
    const title = paper.querySelector('h3 span').textContent;
    figure.addEventListener('click',event => {
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      const image = figure.querySelector('img').cloneNode();
      image.loading = 'eager';
      image.src = figure.href;
      image.addEventListener('error', () => {
        image.src = figure.querySelector('img').src;
      }, { once:true });
      openDialog(title,image);
    });
    paper.querySelector('.cite').addEventListener('click',() => {
      const entry = document.createElement('pre');
      entry.textContent = bibtex(paper);
      const button = document.createElement('button');
      button.className = 'copy-text';
      const label = text('Copy BibTeX','复制 BibTeX');
      button.textContent = label;
      button.addEventListener('click',() => copy(entry.textContent,label,button));
      openDialog('BibTeX',entry,button);
    });
  });
  localize();
})();
