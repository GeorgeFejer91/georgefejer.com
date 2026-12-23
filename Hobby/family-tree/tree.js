(() => {
  'use strict';
  const {people, sources, album} = window.familyArchive;
  const $ = id => document.getElementById(id);
  const el = (tag, text, cls) => {
    const node = document.createElement(tag);
    if (text) node.textContent = text;
    if (cls) node.className = cls;
    return node;
  };
  const button = (text, action, cls) => {
    const b = el('button', text, cls);
    b.type = 'button';
    b.onclick = action;
    return b;
  };
  function link(label, url) {
    const a = el('a',label);
    a.href = url;
    return a;
  }
  const clean = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,' ').trim();
  const names = p => [...new Set(p.names.map(n => n[0]))];
  const title = i => ({33:'Fuchs · given name uncertain',56:'Gutman · given name uncertain',57:'Gabrielle · surname unknown',32:'Dr. Pál Mandel',53:'Pál Mandel · younger generation',39:'Vilma Mandel · wife of Márton',50:'Vilma Mandel · wife of Miklós'}[i] || names(people[i])[0]);
  const related = i => button(title(i), () => open('person',i), 'relative');
  let kind = 'All', branch = 'All', moreImages = false, morePeople = false;
  const pages = [];
  const modal = $('detail'), content = $('contents');
  function open(type,id,sequence) {
    if (!modal.open) pages.length = 0;
    pages.push({type,id:Number(id),sequence});
    if (!modal.open) modal.showModal();
    render();
  }
  function close() { modal.close(); }
  $('close').onclick = close;
  modal.addEventListener('close', () => {
    if (modal.open) return;
    const wasLinked = location.hash === '#person-' + pages[0]?.id;
    pages.length=0;
    content.replaceChildren();
    if(wasLinked) history.replaceState(null,'',location.pathname+location.search);
  });
  $('back').onclick = () => {pages.pop(); render();};
  modal.addEventListener('click',e => {
    if (e.target===modal) {
      const r=modal.getBoundingClientRect();
      if(e.clientX<r.left || e.clientX>r.right || e.clientY<r.top || e.clientY>r.bottom) close();
    }
  });
  function move(delta) {
    const page=pages.at(-1), set=page.sequence;
    page.id=set[(set.indexOf(page.id)+delta+set.length)%set.length];
    render();
  }
  modal.addEventListener('keydown',e => {
    if(pages.at(-1)?.type!=='image') return;
    if(['ArrowRight','ArrowLeft'].includes(e.key)) { e.preventDefault(); move(e.key==='ArrowRight'?1:-1); }
  });
  function render() {
    content.replaceChildren();
    $('back').hidden = pages.length<2;
    const {type,id,sequence} = pages.at(-1);
    const heading=el('h2',type==='image'?album[id].title:title(id));
    heading.id='detail-title';
    heading.tabIndex=-1;
    content.append(heading);
    if(type==='person') personView(id); else imageView(id,sequence);
    modal.scrollTop=0;
    heading.focus({preventScroll:true});
  }
  function photo(i,seq) {
    const a=album[i], b=button('',()=>open('image',i,seq),'picture '+a.kind);
    const img=el('img');
    img.loading='lazy';
    img.alt='';
    img.src=a.file;
    b.append(img,el('small',a.kind+' · '+a.date),el('span',a.title));
    return b;
  }
  function imageView(i,seq) {
    const a=album[i];
    const controls=el('div','','imagebar');
    controls.append(button('← Previous',()=>move(-1)),el('span',(seq.indexOf(i)+1)+' / '+seq.length),button('Next →',()=>move(1)));
    if(seq.length>1)content.append(controls);
    const img=el('img');
    img.src=a.file;
    img.alt=a.title+' · '+a.date;
    const full=link('',a.file);
    full.className='full';
    full.target='_blank';
    full.rel='noopener';
    full.append(img);
    content.append(full,el('p',a.kind+' · '+a.date,'kicker'),el('p',a.caption));
    const credits=el('p','','credits');
    const license={'CC BY-SA 3.0':'by-sa/3.0','CC BY-SA 4.0':'by-sa/4.0','CC0':'zero/1.0'}[a.license];
    credits.append(link(a.credit,a.url),' · ',license?link(a.license,'https://creativecommons.org/'+(a.license==='CC0'?'publicdomain/':'licenses/')+license+'/'):a.license,' · ',link('Open full image',a.file));
    content.append(credits);
    const group=el('div','','relations');
    group.append(el('strong',a.kind==='Portrait'?'Pictured':'Related people'),...a.ids.map(related));
    content.append(group);
  }
  function personView(id) {
    const p=people[id];
    if(p.war) content.append(el('p',p.war,'war'));
    const variants=el('div','','variants');
    for (const [name,note,refs] of p.names) {
      const row=el('p');row.append(el('strong',name));
      if (note) row.append(el('small',note));
      if(refs.length) {
        const cites=el('small');
        for(const [pos,key] of refs.entries()) {
          const [name,paths]=sources[key];
          if(pos)cites.append(' · ');
          cites.append(paths.length?link(name,paths[0].startsWith('archive/')?paths.at(-1):paths[0]):name);
        }
        row.append(cites);
      }
      variants.append(row);
    }
    content.append(variants);
    for(const s of [...p.events,...p.notes])content.append(el('p',s));
    if(p.section)content.append(link('Read the family history →','archive/research.html#'+p.section));
    if(id===4 || id===13)content.append(el('p','Arthur was Ilona’s father. Róza’s maternity for Ilona is unverified.'));
    for(const [key,label] of [['parents','Parents recorded'],['partners','Spouse'],['children','Children'],['siblings','Shared parent']]) {
      if(!p[key].length)continue;
      const row=el('div','','relations');
      row.append(el('strong',label),...p[key].map(related));content.append(row);
    }
    for(const [i,n] of p.other) {
      const row=el('div','','relations');row.append(el('strong',n),related(i));content.append(row);
    }
    if(p.media.length) {
      const block=el('div','','pictures');
      block.append(...p.media.map(i=>photo(i,p.media)));
      content.append(el('h3','Images and records'),block);
    }
    const forms=p.queries.filter(q=>q.endsWith('né')&&!names(p).includes(q));
    if(forms.length) content.append(el('p','Possible married forms for searching only · '+forms.join(' · '),'credits'));
    content.append(el('h3','Sources'));
    for(const key of p.refs) {
      const [name,refs]=sources[key];
      const row=el('p','','reference');
      const path=refs[0];
      row.append(path?link(name,path):name);
      if(refs[1])row.append(' · ',link(refs[1].endsWith('.xls')?'Download index (XLS)':'Online source',refs[1]));
      content.append(row);
    }
  }
  function filters(id, options, select) {
    for(const [value,text] of Object.entries(options)) {
      const b=button(text,()=>{
        for(const x of $(id).children)x.setAttribute('aria-pressed',String(x===b));
        select(value);
      });
      b.setAttribute('aria-pressed',String(value==='All'));
      $(id).append(b);
    }
  }
  function gallery() {
    const set=album.map((a,i)=>i).filter(i=>kind==='All'||album[i].kind===kind);
    $('pictures').replaceChildren(...set.slice(0,moreImages?set.length:8).map(i=>photo(i,set)));
    $('expand').hidden=set.length<=8;
    $('expand').textContent=moreImages?'Show fewer images':'Show all '+set.length+' images';
  }
  function directory() {
    const q=clean($('lookup').value).split(' ');
    const ids=Object.keys(people).filter(i=>{
      const p=people[i], hay=clean([...names(p),...p.queries,...p.events,title(i)].join(' '));
      const b=Number(i);
      return q.every(w=>hay.includes(w)) && (branch==='All' || branch==='War'&&p.war ||
        branch==='Core'&&(b<=10||[56,57,89,90].includes(b)) ||
        branch==='Arthur'&&([3,4,8].includes(b)||b>=11&&b<=27) ||
        branch==='Mandel'&&(b===13||b>=28&&b<=55||b===58) ||
        branch==='Bekes'&&(b>=54&&b<=74&&![56,57,58].includes(b)||b===88||b>=91&&b<=94) ||
        branch==='Reichman'&&([6,7,9].includes(b)||b>=75&&b<=87));
    });
    const limit=morePeople?ids.length:12;
    $('total').textContent=ids.length?Math.min(limit,ids.length)+' of '+ids.length+' people':'No match. Try a shorter name or another branch.';
    const matches=$('matches');matches.replaceChildren();
    for(const i of ids.slice(0,limit)) {
      const p=people[i], b=button('',()=>open('person',i),'entry');
      b.append(el('span',title(i)));
      const variants=names(p).slice(1);
      const event=p.events.find(s=>s.startsWith('Birth')||s.startsWith('Death'));
      if(variants.length)b.append(el('small',variants.join(' · ')));
      if(event)b.append(el('small',event));
      if(p.war)b.append(el('small',p.war,'war'));
      if(p.media.length)b.append(el('small',p.media.length+' image'+(p.media.length===1?'':'s')+' ↗','counter'));
      matches.append(b);
    }
    $('allnames').hidden=ids.length<=12;
    $('allnames').textContent=morePeople?'Show fewer people':'Show all '+ids.length+' people';
  }
  $('lookup').addEventListener('input',()=>{ morePeople=false;directory(); });
  $('expand').onclick=()=>{moreImages=!moreImages;gallery();if(!moreImages)$('album').scrollIntoView();};
  $('allnames').onclick=()=>{morePeople=!morePeople;directory();if(!morePeople)$('people').scrollIntoView();};
  document.querySelectorAll('[data-person]').forEach(a=>a.addEventListener('click',e=>{
    if(e.ctrlKey||e.shiftKey||e.metaKey||e.altKey)return;
    e.preventDefault();open('person',a.dataset.person);
  }));
  filters('types',{All:'All',Portrait:'Portraits',Place:'Places',Document:'Documents'},v=>{kind=v;moreImages=false;gallery();});
  filters('branches',{All:'All',Core:'Fried · Fejér',Arthur:'Weinberger · Szőllősy',Mandel:'Mandel',Bekes:'Fried · Békés',Reichman:'Reichmann',War:'Shoah records'},v=>{branch=v;morePeople=false;directory();});
  $('album').hidden=$('people').hidden=false;
  gallery();directory();
  function showLinkedPerson() {
    const id=location.hash.match(/^#person-(\d+)$/)?.[1];
    if(id && people[id]) {
      pages.length=0;
      open('person',id);
    } else if (modal.open) close();
  }
  window.addEventListener('hashchange',showLinkedPerson);
  showLinkedPerson();
})();
