const { createElement: h, useEffect, useLayoutEffect, useRef, useState } = React;

const initialProfessors = [
  ['محمدحسین', 'شفیع‌آبادی', 'دکتری', 'مهندسی کامپیوتر', [], {
    gender: 'man',
    photo: './portraits/shafiabadi.webp',
    role: 'رئیس دانشکدهٔ هوش مصنوعی و فناوری‌های پیشرفته دانشگاه آزاد اسلامی واحد اسلامشهر',
    topics: ['علوم کامپیوتر', 'هوش مصنوعی'],
    bio: 'دکتر محمدحسین شفیع‌آبادی عضو هیئت علمی دانشگاه آزاد اسلامی است. در وب‌سایت شخصی‌اش از بیش از ۲۵ سال تجربهٔ تدریس و آموزش در حوزه‌های کامپیوتر و هوش مصنوعی می‌گوید. بخشی از فعالیت آموزشی او به طراحی و برگزاری دوره‌های کاربردی هوش مصنوعی برای سازمان‌ها و شرکت‌ها اختصاص دارد.',
    website: 'https://shafiabadi.ir/',
    teaching: 'https://shafiabadi.ir/Professor',
  }],
  ['علی', 'صیادی', 'دانشجوی دکتری', 'مهندسی کامپیوتر، گرایش نرم‌افزار', [
    'آزمایشگاه پایگاه داده', 'مهندسی نرم‌افزار', 'داده‌کاوی', 'مبانی داده‌کاوی',
    'آزمایشگاه مهندسی نرم‌افزار', 'برنامه‌سازی پیشرفته', 'طراحی الگوریتم',
    'ساختمان داده', 'طراحی سیستم‌های شی‌گرا', 'تحلیل و طراحی سیستم‌ها',
    'کارگاه برنامه‌نویسی متلب', 'پروژهٔ نرم‌افزار', 'کارآموزی',
  ], {
    gender: 'man',
    title: 'دکتر',
    photo: './portraits/sayyadi-transparent.webp',
    role: 'استاد مشاور انجمن علمی کامپیوتر و مدیر مدرسهٔ عالی و مهارتی کامپیوتر واحد اسلامشهر',
    bio: 'علی صیادی مدرس دانشگاه آزاد اسلامی در واحدهای اسلامشهر، تهران مرکزی و تهران جنوب است. در سیویلیکا، تحصیلات او در مقطع دکتری تخصصی مهندسی کامپیوتر، گرایش نرم‌افزار، در واحد تهران مرکزی به‌صورت در حال تحصیل ثبت شده است. در مقاله‌های او موضوع‌هایی مانند یادگیری ماشین و داده‌کاوی آموزشی دیده می‌شود. کتاب «داده‌کاوی و کاربردهای آن در نظام آموزشی» نیز در فهرست آثار او آمده است. درس‌های این پروفایل از سوابق تدریس واحد اسلامشهر انتخاب شده‌اند.',
    research: 'https://civilica.com/p/118303/',
    resume: 'https://civilica.com/p/118303/print/',
  }],
];

const computerEngineering = 'مهندسی کامپیوتر';
const programOf = professor => professor[5].program ?? computerEngineering;
const uniqueOptions = items => [...new Set(items)].sort((a, b) => a.localeCompare(b, 'fa'));
const format = new Intl.NumberFormat('fa-IR');
const channel = 'https://t.me/AI_Computer7';
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
const normalize = value => value.replaceAll('ي', 'ی').replaceAll('ك', 'ک').replace(/[\u200c\s]+/g, '');

function Filter({ label, all, options, value, onChange }) {
  return h('label', { className: 'filter' },
    h('span', null, label),
    h('div', { className: 'select-control', 'data-active': Boolean(value) },
      h('select', { value, onChange: event => onChange(event.target.value) },
        h('option', { value: '' }, all),
        ...options.map(option => h('option', { key: option, value: option }, option)),
      ),
    ),
  );
}

function professorName([first, last, degree, , , profile]) {
  const title = profile.title ?? (degree === 'دکتری' ? 'دکتر' : '');
  return [title, first, last].filter(Boolean).join(' ');
}

function Portrait({ profile }) {
  const [failedPhoto, setFailedPhoto] = useState(false);
  return h('div', { className: 'portrait', 'data-gender': profile.gender, 'aria-hidden': true },
    profile.photo && !failedPhoto
      ? h('img', { src: profile.photo, alt: '', loading: 'lazy', decoding: 'async', onError: () => setFailedPhoto(true) })
      : h('span', { className: 'portrait-silhouette' }),
  );
}

function ProfessorCard({ professor, onSelect }) {
  const [first, last, degree, , courses, profile] = professor;
  const tags = profile.topics ?? courses;
  const name = professorName(professor);
  return h('article', { className: 'card', 'data-professor': first + ' ' + last },
    h('div', { className: 'card-profile' }, h(Portrait, { profile })),
    h('div', { className: 'card-body' },
      h('h3', null, name),
      h('p', { className: 'field' }, programOf(professor)),
      h('span', { className: 'degree' }, degree),
      h('div', { className: 'courses', 'aria-label': profile.topics ? 'حوزه‌های تدریس' : 'درس‌ها' },
        ...tags.slice(0, 3).map(tag => h('span', { key: tag }, tag)),
      ),
      h('button', { className: 'card-open', type: 'button', 'aria-haspopup': 'dialog',
        'aria-label': 'مشاهدهٔ پروفایل ' + name, onClick: () => onSelect(professor) }, 'مشاهدهٔ پروفایل'),
    ),
  );
}

function ProfessorDialog({ professor, onClose }) {
  const dialog = useRef(null);
  useLayoutEffect(() => {
    dialog.current.showModal();
  }, []);

  const [, , degree, field, courses, profile] = professor;
  const name = professorName(professor);

  return h('dialog', {
    ref: dialog, className: 'profile-dialog', 'aria-labelledby': 'profile-name',
    onClose, onClick: event => {
      if (event.target === event.currentTarget) dialog.current.close();
    },
  },
    h('div', { className: 'profile-content' },
      h('button', { className: 'profile-close', type: 'button', autoFocus: true, 'aria-label': 'بستن پنجره',
        onClick: () => dialog.current.close() }, '×'),
      h('div', { className: 'profile-heading' },
        h(Portrait, { profile }),
        h('div', null, h('h2', { id: 'profile-name' }, name), h('p', { className: 'field' }, field)),
      ),
      h('dl', { className: 'profile-details' },
        h('div', null, h('dt', null, 'مدرک تحصیلی'), h('dd', null, degree)),
        h('div', null, h('dt', null, 'رشته'), h('dd', null, programOf(professor))),
        profile.role && h('div', null, h('dt', null, 'سمت دانشگاهی'), h('dd', null, profile.role)),
        profile.office && h('div', null, h('dt', null, 'دفتر'), h('dd', null, profile.office)),
        profile.email && h('div', null, h('dt', null, 'ایمیل'), h('dd', null, h('a', { href: 'mailto:' + profile.email, dir: 'ltr' }, profile.email))),
      ),
      h('h3', null, profile.topics ? 'حوزه‌های تدریس' : 'درس‌ها'),
      h('div', { className: 'courses' }, ...(profile.topics ?? courses).map(tag => h('span', { key: tag }, tag))),
      profile.bio && h('section', { className: 'profile-bio', 'aria-labelledby': 'profile-bio-title' },
        h('h3', { id: 'profile-bio-title' }, 'دربارهٔ استاد'),
        h('p', { className: 'profile-bio-text' }, profile.bio),
      ),
      (profile.website || profile.research) && h('div', { className: 'profile-links' },
        profile.website && h('a', { className: 'primary-link', href: profile.website }, 'وب‌سایت شخصی استاد'),
        profile.teaching && h('a', { className: 'primary-link', href: profile.teaching }, 'سوابق تدریس'),
        profile.research && h('a', { className: 'primary-link', href: profile.research }, 'پروفایل پژوهشی در سیویلیکا'),
      ),
      profile.resume && h('a', { className: 'primary-link profile-resume', href: profile.resume, download: true }, 'دریافت فایل رزومه'),
    ),
  );
}

const floatingSymbols = [
  ['</>', 10, 23], ['⚖', 24, 49], ['♪', 7, 70], ['∑', 30, 82], ['⚙', 29, 9],
  ['✎', 84, 18], ['⚗', 76, 40], ['⌂', 94, 53], ['文', 82, 76], ['◎', 70, 92],
];

function HeroArtwork() {
  const artwork = useRef(null);
  useEffect(() => {
    if (!window.IntersectionObserver) return;
    const node = artwork.current;
    const observer = new IntersectionObserver(([entry]) => {
      node.dataset.visible = String(entry.isIntersecting);
    });
    observer.observe(node);
    return () => observer.disconnect();
  }, []);
  return h('div', { className: 'hero-art', ref: artwork },
    h('div', { className: 'sculpture-stage', 'aria-hidden': true, dir: 'ltr' },
      h('img', { className: 'university-sculpture', src: './azad-emblem-sculpture.webp', alt: '', width: 320, height: 511, decoding: 'async', fetchPriority: 'low' }),
      ...floatingSymbols.map(([symbol, x, y], index) => h('span', {
        key: symbol,
        className: 'floating-symbol',
        style: { left: x + '%', top: y + '%', animationDelay: -(index * .43) + 's',
          animationDuration: 3.6 + index % 3 * .65 + 's' },
      }, symbol)),
    ),
  );
}

function SiteFooter() {
  const footer = useRef(null);
  useEffect(() => {
    const node = footer.current;
    if (!window.IntersectionObserver || reducedMotion.matches) return;
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        node.classList.add('footer-visible');
        observer.disconnect();
      }
    });
    observer.observe(node);
    return () => observer.disconnect();
  }, []);
  return h('footer', { ref: footer }, h('div', { className: 'wrap footer-inner' },
    h('div', { className: 'footer-brand' },
      h('img', { src: './logo.webp', loading: 'lazy', decoding: 'async', width: 46, height: 46, alt: '' }),
      h('div', null,
        h('strong', null, 'انجمن علمی کامپیوتر'),
        h('small', null, 'دانشگاه آزاد اسلامی واحد اسلامشهر'),
        h('small', { className: 'designer-credit' }, 'طراح سایت · ',
          h('a', { href: 'http://novanweb.ir/' }, 'محمدمهدی ناصری')),
      ),
    ),
    h('a', { className: 'channel-link', href: channel, lang: 'en', dir: 'ltr' }, 'AI Computer'),
  ));
}

function App() {
  const [professors,setProfessors] = useState(initialProfessors);
  useEffect(() => {
    let active = true;
    const controller = new AbortController();
    async function refresh() {
      try {
        const response = await fetch('./admin-panel/api/public', {
          cache: 'no-store', signal: controller.signal,
        });
        if (!response.ok) return;
        const records = await response.json();
        if (active && Array.isArray(records) && records.every(record =>
          Array.isArray(record) && record.length === 6 && Array.isArray(record[4]) && record[5])) {
          setProfessors(records);
        }
      } catch { /* The locally available directory remains usable during a connection failure. */ }
    }
    refresh();
    window.addEventListener('focus', refresh);
    return () => { active = false; controller.abort(); window.removeEventListener('focus', refresh); };
  }, []);
  const programs = [computerEngineering, ...uniqueOptions(professors.map(programOf)).filter(program => program !== computerEngineering)];
  const degrees = uniqueOptions(professors.map(professor => professor[2]));
  useEffect(() => { document.dispatchEvent(new Event('ostad:ready')); }, []);
  const [light, setLight] = useState(() => {
    try { return localStorage.getItem('ostad-bank-theme') === 'light'; }
    catch { return false; }
  });
  useLayoutEffect(() => {
    document.documentElement.dataset.theme = light ? 'light' : 'dark';
    try { localStorage.setItem('ostad-bank-theme', light ? 'light' : 'dark'); }
    catch { /* The toggle remains available for this session. */ }
  }, [light]);
  function toggleTheme() {
    if (reducedMotion.matches || !document.startViewTransition) {
      setLight(current => !current);
      return;
    }
    document.startViewTransition(() => {
      ReactDOM.flushSync(() => setLight(current => !current));
    });
  }
  const [search, setSearch] = useState('');
  const [program, setProgram] = useState('');
  const [lesson, setLesson] = useState('');
  const [degree, setDegree] = useState('');
  const [selectedProfessor, setSelectedProfessor] = useState(null);
  const searchInput = useRef(null);
  const grid = useRef(null);
  const previousCards = useRef(new Map());
  const query = normalize(search);
  const hasFilters = search || program || lesson || degree;
  const programProfessors = professors.filter(professor => !program || programOf(professor) === program);
  const lessons = uniqueOptions(programProfessors.flatMap(professor => professor[4]));
  const results = programProfessors.filter(professor => {
    const [, , credential, field, courses, profile] = professor;
    return normalize([professorName(professor), programOf(professor), field, ...courses, ...(profile.topics ?? [])].join(' ')).includes(query) &&
      (!lesson || courses.includes(lesson)) && (!degree || degree === credential);
  });
  const resultIds = results.map(([first, last]) => first + ' ' + last).join('|');

  function updateFilters(update) {
    if (!reducedMotion.matches) {
      previousCards.current = new Map(Array.from(grid.current?.children ?? [], card => {
        const { x, y } = card.getBoundingClientRect();
        return [card.dataset.professor, { x, y }];
      }));
    }
    update();
  }

  useLayoutEffect(() => {
    const positions = previousCards.current;
    previousCards.current = null;
    if (!grid.current || !positions || reducedMotion.matches || !Element.prototype.animate) return;

    let entering = 0;
    const cards = Array.from(grid.current.children);
    for (const card of cards) {
      card.getAnimations().find(animation => animation.id === 'results')?.cancel();
    }
    const layout = cards.map(card => {
      const { x, y } = card.getBoundingClientRect();
      return { card, x, y };
    });
    for (const { card, x, y } of layout) {
      const previous = positions.get(card.dataset.professor);
      if (!previous) {
        card.animate([{ opacity: 0, translate: '0 9px' }, { opacity: 1, translate: 'none' }],
          { id: 'results', duration: 280, delay: entering++ * 24, fill: 'backwards', easing: 'ease-out' });
      } else if (previous.x !== x || previous.y !== y) {
        card.animate([{ translate: `${previous.x - x}px ${previous.y - y}px` }, { translate: 'none' }],
          { id: 'results', duration: 320, easing: 'cubic-bezier(.2,.75,.25,1)' });
      }
    }
  }, [resultIds]);

  function reset() {
    updateFilters(() => {
      setSearch('');
      setProgram('');
      setLesson('');
      setDegree('');
    });
    searchInput.current.focus({ preventScroll: true });
  }

  return h(React.Fragment, null,
    h('header', null, h('div', { className: 'wrap header-inner' },
      h('a', { className: 'brand', href: '#top' },
        h('img', { src: './logo.webp', decoding: 'async', width: 56, height: 56, alt: 'لوگوی انجمن علمی کامپیوتر' }),
        h('div', null, h('strong', null, 'استادبانک'), h('small', null, 'دانشگاه آزاد اسلامشهر')),
      ),
      h('nav', { 'aria-label': 'ناوبری اصلی' },
        h('a', { className: 'nav-directory', href: '#directory' }, 'فهرست استادان'),
        h('button', { className: 'theme-toggle', type: 'button', onClick: toggleTheme,
          'aria-label': light ? 'حالت تیره' : 'حالت روشن',
          title: light ? 'حالت تیره' : 'حالت روشن',
        }, h('span', { className: light ? 'theme-moon' : 'theme-sun', 'aria-hidden': true },
          !light && Array.from({ length: 8 }, (_, index) => h('i', { key: index, style: { rotate: index * 45 + 'deg' } })))),
        
      ),
    )),
    h('main', { id: 'top' },
      h('section', { className: 'hero' }, h('div', { className: 'wrap hero-inner' },
        h('div', { className: 'hero-copy' },
          h('p', { className: 'eyebrow' }, 'دانشگاه آزاد اسلامی واحد اسلامشهر'),
          h('h1', null, 'بانک استادان ', h('span', null, 'دانشگاه')),
          h('p', { className: 'intro' }, 'استادان دانشگاه را بر اساس نام، رشته، درس یا مدرک تحصیلی پیدا کنید.'),
          h('a', { className: 'primary-link', href: '#directory' }, h('i', { className: 'search-icon', 'aria-hidden': true }), 'جست‌وجوی استادان'),
        ),
        h(HeroArtwork),
      )),
      h('section', { className: 'wrap directory', id: 'directory', 'aria-labelledby': 'list-title' },
        h('div', { className: 'filters', role: 'search', 'aria-label': 'جست‌وجوی استادان' },
          h('label', { className: 'filter' }, h('span', null, 'جست‌وجو'),
            h('div', { className: 'search' },
              h('i', { className: 'search-icon', 'aria-hidden': true }),
              h('input', { ref: searchInput, type: 'search', value: search, placeholder: 'نام استاد، رشته یا درس', onChange: event => {
                const value = event.target.value;
                updateFilters(() => setSearch(value));
              } }),
            ),
          ),
          h(Filter, { label: 'رشته', all: 'همهٔ رشته‌ها', options: programs, value: program, onChange: value => updateFilters(() => {
            setProgram(value);
            if (lesson && value && !professors.some(professor => programOf(professor) === value && professor[4].includes(lesson))) setLesson('');
          }) }),
          h(Filter, { label: 'درس', all: 'همهٔ درس‌ها', options: lessons, value: lesson, onChange: value => updateFilters(() => setLesson(value)) }),
          h(Filter, { label: 'مدرک تحصیلی', all: 'همهٔ مدارک', options: degrees, value: degree, onChange: value => updateFilters(() => setDegree(value)) }),
        ),
        h('div', { className: 'professor-list' },
          h('div', { className: 'list-header' },
            h('div', { className: 'list-title-group' },
              h('h2', { id: 'list-title' }, 'فهرست استادان'),
              h('p', { className: 'result-count', role: 'status' }, format.format(results.length) + ' استاد'),
            ),
            h('div', { className: 'list-actions' },
              hasFilters && h('button', { className: 'reset', type: 'button', onClick: reset }, 'پاک کردن فیلترها'),
            ),
          ),
          results.length
            ? h('div', { className: 'grid', ref: grid }, results.map(professor => h(ProfessorCard, { key: professor[5].id || professor.slice(0, 2).join(' '), professor, onSelect: setSelectedProfessor })))
            : h('div', { className: 'empty' },
              h('i', { className: 'search-icon', 'aria-hidden': true }),
              h('strong', null, 'استادی پیدا نشد.'),
              h('p', null, 'عبارت جست‌وجو یا فیلترها را تغییر دهید.'),
            ),
        ),
      ),
    ),
    h(SiteFooter),
    selectedProfessor && h(ProfessorDialog, { professor: selectedProfessor, onClose: () => setSelectedProfessor(null) }),
  );
}

ReactDOM.createRoot(document.getElementById('root')).render(h(App));
