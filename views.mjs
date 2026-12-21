const stories=[
  {
    slug:'winter-roads',section:'roads',category:'Дороги',date:21,
    title:'Зимнее обслуживание дорог',
    lead:'Как оставить проезд свободным для снегоуборочной техники и сообщить о заносе.',
    copy:[
      'Перед расчисткой перенесите машины с обочин на участок. Оставьте свободными перекрёстки и площадки, на которых разворачивается трактор.',
      'Если снегом завалило проезд, укажите в обращении улицу и ближайший номер участка. Уточните, перекрыта ли дорога целиком или осталась узкая полоса для проезда.'
    ],
    link:'/servisy/zayavki/',action:'Сообщить о заносе'
  },
  {
    slug:'holiday-schedule',section:'board',category:'Правление',date:18,
    title:'Приём в правлении в праздники',
    lead:'Где уточнить часы приёма и как передать вопрос правлению до поездки.',
    copy:[
      'Перед поездкой загляните в раздел «Контакты». Там собраны способы связи с правлением. Точные часы праздничного приёма пока не опубликованы.',
      'В обращении укажите номер участка и кратко опишите вопрос. Если нужна справка, напишите, какой документ вам требуется.'
    ],
    link:'/kontakty/',action:'Контакты правления'
  },
  {
    slug:'meter-reading',section:'services',category:'Сервисы',date:12,
    title:'Показания за декабрь',
    lead:'Где внести показания счётчика и проверить последнюю запись по участку.',
    copy:[
      'Откройте раздел «Передать показания». Проверьте номер участка, выберите счётчик и внесите текущее значение.',
      'После сохранения проверьте дату и значение в истории. Повторно вводить те же показания не нужно. В деморежиме записи видны только в этом браузере.'
    ],
    link:'/servisy/pokazaniya/',action:'Передать показания'
  }
]
const paths={
  account:'<circle cx="12" cy="7" r="4.5"/><path d="M3 22c0-11 18-11 18 0"/>',
  pass:'<path d="M2 5h20v14H2zM5 10h4m-4 4h7M17 5v2m0 4v2m0 4v2"/>',
  meter:'<path d="M14 2 4 14h7l-1 8 10-13h-7z"/>',
  mail:'<path d="M2 5h20v14H2zM2 6l10 8L22 6"/>',
  bank:'<path d="M3 5h15v3M3 5v15h18V8H6Q3 8 3 5l13-3M21 12h-6v4h6"/>',
  pause:'<path d="M8 5v14m8-14v14"/>',
  play:'<path d="M6 4v16l13-8z"/>',
  arrow:'<path d="M3 12h18m-7-7 7 7-7 7"/>'
}
function icon(name){
  return `<svg class="line-icon ${name}" viewBox="0 0 24 24" aria-hidden="true">${paths[name]}</svg>`
}
const arrow=icon('arrow')
export function banner(links,active,content,style='',art=''){
  return `<header class="panorama ${style}">
    <div class="vista" aria-hidden="true"><img src="/art/${art||'winter'}.webp" data-fixed="${art}" alt="" fetchpriority="high"><canvas></canvas></div>
    <div class="shell">
      <div class="topline">
        <a class="to-home" href="/" aria-label="СНТ Правда · На главную"><img src="/mark.svg" alt=""><img src="/pravda.svg" alt=""></a>
        <nav class="chapter-nav" aria-label="Главное меню">${links(active)}</nav>
        <div class="tools">
          <button type="button" id="font-toggle" aria-label="Увеличить шрифт" aria-pressed="false">Аа</button>
          <button type="button" id="pause" aria-label="Пауза" aria-pressed="false">${icon('pause')}${icon('play')}</button>
          <a class="cabinet" href="/lk/" aria-label="Личный кабинет">${icon('account')}<span>Личный кабинет</span></a>
          <button class="burger" id="menu-toggle" aria-label="Меню" aria-expanded="false" aria-controls="mobile-nav">☰</button>
        </div>
      </div>
      <nav class="mobile-nav" id="mobile-nav" aria-label="Мобильное меню">${links(active)}<a href="/lk/">Личный кабинет</a></nav>
      <div class="hero-copy">${content}</div>
    </div>
  </header>
  <div class="demo-strip"><div class="shell"><span>Демо · используйте вымышленные данные</span><a href="/informaciya/">Помощь ↗</a></div></div>`
}
export function newsPage(){
  const tabs=[['all','Все новости'],...stories.map(s=>[s.section,s.category])]
  return {
    hero:`<div class="kicker">СНТ «Правда»</div><h1>Новости</h1>
      <nav class="editions" aria-label="Рубрики">${tabs.map(([id,label])=>
        `<a data-section="${id}" href="/novosti/${id==='all'?'':'?rubrika='+id}">${label}</a>`).join('')}</nav>`,
    style:'journal',
    body:`<main class="shell paper"><div class="stories">${stories.map(s=>
      `<a class="story" data-story="${s.section}" href="/novosti/${s.slug}/">
        <div class="print"><img src="/art/${s.slug}.webp" alt=""></div>
        <div class="caption"><div class="byline">${s.category}<time datetime="2026-12-${s.date}">${s.date} декабря 2026</time></div>
        <h2>${s.title}</h2><p>${s.lead}</p><span class="read">Читать ${arrow}</span></div>
      </a>`).join('')}</div></main>`
  }
}
export function publishArticles(page){
  for(const [index,s] of stories.entries()){
    const next=stories[(index+1)%stories.length]
    page('/novosti/'+s.slug+'/',s.title,s.lead,{
      style:'issue',art:s.slug,
      hero:`<a class="kicker" href="/novosti/?rubrika=${s.section}">← ${s.category}</a><h1>${s.title}</h1>
        <time datetime="2026-12-${s.date}">${s.date} декабря 2026</time>`,
      body:`<main class="shell paper"><div class="reading">
        <article><p class="standfirst">${s.lead}</p>${s.copy.map(t=>'<p>'+t+'</p>').join('')}
        <a class="read" href="${s.link}">${s.action} ${arrow}</a></article>
        <aside><div class="kicker">Читайте также</div><a href="/novosti/${next.slug}/">
          <div class="print"><img alt="" src="/art/${next.slug}.webp"></div><h2>${next.title}</h2></a>
          <a class="read" href="/novosti/">Все новости ${arrow}</a></aside></div></main>`
    },'/novosti/')
  }
}
export function lot(){
  const services=[
    ['pass','Оформить пропуск','/servisy/propusk/'],
    ['meter','Передать показания','/servisy/pokazaniya/'],
    ['mail','Написать в правление','/servisy/zayavki/'],
    ['bank','Взносы и квитанции','/oplata/']
  ]
  return {
    style:'lot',
    hero:`<div class="kicker">Личный кабинет</div><h1>Участок № 42</h1>
      <div class="ledger">
        <a href="/oplata/">Начислено за месяц<b>2 500 ₽</b></a>
        <a href="/oplata/">Долг<b>0 ₽</b></a>
        <a href="/servisy/propusk/">Активные пропуска<b id="count-passes">0</b></a>
      </div>`,
    body:`<main class="shell paper">
      <div class="desk">
        <section id="barrier">
          <div class="entry" aria-hidden="true">
            <div class="post"></div><div class="gate-art"><i></i></div>
          </div>
          <div class="drive">
            <div class="kicker">DoorHan · Симуляция</div><h2>Главный въезд</h2>
            <button type="button" id="open-gate">Открыть шлагбаум</button>
          </div>
          <div id="gate-status" role="status">Физический шлагбаум не подключён.</div>
        </section>
        <section class="actions"><h2>Сервисы участка</h2>
          ${services.map(([symbol,text,href])=>`<a href="${href}">${icon(symbol)}${text}${arrow}</a>`).join('')}
        </section>
      </div>
      <div class="records">
        <section><h2>Мои пропуска</h2><div id="pass-list"></div></section>
        <section><h2>История начислений</h2>
          <div class="statement"><time datetime="2026-12-01">1 декабря 2026</time><h3>Членский взнос</h3><span>2 500 ₽ · оплачено</span></div>
          <a class="read" href="/oplata/">Квитанции ${arrow}</a>
        </section>
      </div></main>`
  }
}

const directory=[
  ['chair','Председатель','Документы и собрания'],
  ['accounts','Бухгалтер','Взносы и квитанции'],
  ['street','Кураторы улиц','Дороги и снег'],
  ['gate','Охрана','Пропуска и шлагбаум'],
  ['power','Электрик','Электросети']
]

function seal(){
  return `<svg class="postmark" viewBox="0 0 170 100" aria-hidden="true" fill="none" stroke="currentColor">
    <g transform="rotate(-14 120 50)">
      <circle cx="120" cy="50" r="47" stroke-width="1.8"/>
      <circle cx="120" cy="50" r="42"/>
      <path d="M81 36h78m-78 27h78M109 26l11-10 11 10m-19-2v8h16v-8m-11 8v-6h6v6" stroke-width="1.5"/>
      <g text-anchor="middle" fill="currentColor" stroke="none" font-family="Georgia,serif">
        <text x="121" y="55" font-size="16" letter-spacing="2">ПРАВДА</text>
        <text x="122" y="80" font-size="13" letter-spacing="4">СНТ</text>
      </g>
    </g>
    <path d="M2 32q12-8 24 0t24 0t24 0M2 41q12-8 24 0t24 0t24 0M2 50q12-8 24 0t24 0t24 0M2 59q12-8 24 0t24 0t24 0M2 68q12-8 24 0t24 0t24 0" stroke-width="1.5"/>
  </svg>`
}

const letterTop=title=>`<a href="/" class="kicker">← На главную</a><h1>${title}</h1>`
export function contacts(){
  return {
    style:'compact',
    hero:letterTop('Контакты'),
    body:`<main class="shell paper correspondence">
      <section>
        <h2>Кому написать</h2>
        <nav class="directory" aria-label="Правление и службы">
          ${directory.map(([key,name,topic])=>`
            <a href="/servisy/zayavki/?to=${key}">
              <span>${name}</span><i></i><small>${topic}</small>${arrow}
            </a>`).join('')}
        </nav>
        <a class="read" href="/servisy/zayavki/">${icon('mail')} Написать в правление</a>
        <p class="letter-note">Телефоны служб пока не опубликованы.</p>
      </section>
      <aside class="location">
        <figure class="postcard">
          <img src="/art/holiday-schedule.webp" alt="Снегирь на почтовом ящике у дачи">
          <figcaption>Садоводство «Правда»</figcaption>${seal()}
        </figure>
        <p>Агалатовское сельское поселение<br>Всеволожский район, Ленинградская область</p>
        <a class="read" href="/karta-snt/">Схема участков ${arrow}</a>
      </aside>
    </main>`
  }
}

export function correspondence(){
  const topics=[...directory.map(row=>row[2]),'Уличное освещение','Мусор','Водоснабжение','Другое']
  return {
    style:'compact',
    hero:'<a href="/kontakty/" class="kicker">← Контакты</a><h1>Обращение</h1>',
    body:`<main class="shell paper correspondence letters">
      <form class="form" id="issue-form">
        <label class="letter-line"><span>Кому</span>
          <select name="recipient">
            <option value="board" data-topic="Другое">Правление</option>
            ${directory.map(([key,name,topic])=>`<option value="${key}" data-topic="${topic}">${name}</option>`).join('')}
          </select>
        </label>
        <label class="letter-line"><span>Тема</span><select name="type">
          ${topics.map(topic=>`<option>${topic}</option>`).join('')}
        </select></label>
        <label class="letter-line"><span>Место</span><input name="place" required placeholder="Улица или номер участка"></label>
        <label class="message"><span>Сообщение</span>
          <textarea name="message" rows="4" required minlength="5" placeholder="Опишите ваш вопрос"></textarea>
        </label>
        <p class="letter-note" id="local-only">В деморежиме письмо сохранится только в этом браузере. Адресат его не получит.</p>
        <button class="read" aria-describedby="local-only">${icon('mail')} Сохранить обращение</button>
        <div id="issue-status" role="status"></div>
      </form>
      <section class="outbox">
        <h2>Мои обращения</h2>
        <div id="issue-list"></div>
      </section>
    </main>`
  }
}
