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
  const branchLabels = {
    125:'born 1910',126:'wife of Béla Somogyi',137:'born 1846',139:'born 1822',141:'died 1835',
    143:'born 1749',147:'father of János',151:'born 1882',158:'born 1902',159:'daughter of Manó',
    166:'died 1922',167:'wife of Ignác Németh',169:'wife of Kálmán Nádosy',177:'wife of Richárd Stefaics',
    183:'wife of Adolf Wieser',187:'husband of Lara',189:'son of Imre',191:'son of Emánuel',192:'died 1815',193:'daughter of Franciska'
  };
  const title = i => branchLabels[i] ? people[i].names[0][0]+' · '+branchLabels[i] : ({36:'József Mandel · son of Ábrahám',130:'József Mandel · artist',46:'Dezső Mandel · husband of Laura',111:'Dezső Mandel · industrialist',33:'Fuchs · given name uncertain',32:'Dr. Pál Mandel',53:'Pál Mandel · younger generation',39:'Vilma Mandel · wife of Márton',50:'Vilma Mandel · wife of Miklós'}[i] || names(people[i])[0]);
  const related = i => button(title(i), () => open('person',i), 'relative');
  let kind = 'All', moreImages = false;
  const pages = [];
  const modal = $('detail'), content = $('contents');
  const menu=$('menu');
  function closeMenu() { menu.setAttribute('aria-expanded','false'); }
  menu.onclick=()=>menu.setAttribute('aria-expanded',menu.getAttribute('aria-expanded')!=='true');
  document.addEventListener('click',e=>{if(!menu.contains(e.target))closeMenu();});
  document.addEventListener('keydown',e=>{
    if(e.key==='Escape' && menu.getAttribute('aria-expanded')==='true'){
      closeMenu();menu.focus();
    }
  });
  $('find-person').onclick=()=>{
    closeMenu();
    $('lookup').focus({preventScroll:true});
    $('finder').scrollIntoView({block:'start'});
  };
  // Only horizontal, single-finger swipes on the image turn the page.
  // Leave native pinch zoom, vertical scrolling and taps on the scan intact.
  let start;
  content.addEventListener('touchstart',e=>{
    start=e.touches.length===1 && e.target.closest('.full') && window.visualViewport?.scale===1
      ? e.touches[0] : null;
  },{passive:true});
  content.addEventListener('touchcancel',()=>{start=null;});
  content.addEventListener('touchend',e=>{
    if(!start||e.touches.length || pages.at(-1)?.type!=='image')return;
    const dx=e.changedTouches[0].clientX-start.clientX, dy=e.changedTouches[0].clientY-start.clientY;
    start=null;
    if(Math.abs(dx)>55 && Math.abs(dx)>2*Math.abs(dy) && pages.at(-1).sequence.length>1){
      if(e.cancelable)e.preventDefault();
      move(dx<0?1:-1);
    }
  },{passive:false});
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
    const actions=el('div','','profile-actions');
    const locateButton=button('Show in tree',()=>{close();requestAnimationFrame(()=>locate(id));});
    const scrollTo = selector=>()=>{
      const target=content.querySelector(selector);
      if(!target)return;
      target.focus({preventScroll:true});
      target.scrollIntoView({block:'center'});
    };
    actions.append(locateButton);
    if(window.treeUI?.chart)actions.append(button('Family chart',()=>{close();window.treeUI.chart(id);}));
    if(p.parents.length+p.partners.length+p.children.length+p.other.length)
      actions.append(button('Family',scrollTo('.relations button')));
    if(p.media.length)actions.append(button('Images ('+p.media.length+')',scrollTo('.pictures button')));
    actions.append(link('Direct link','#person-'+id));
    content.append(actions);
    if(p.war) content.append(el('p',p.war,'war'));
    if(id===57)content.append(el('p','Her birth surname and parents are unknown. Her relationship to György Jr. is unconfirmed.'));
    if(id===56)content.append(el('p','Her given name remains uncertain.'));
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
    if(kind==='All'){
      const priority={Portrait:2,Wedding:1};
      set.sort((a,b)=>(priority[album[b].kind]||0)-(priority[album[a].kind]||0));
    }
    $('pictures').replaceChildren(...set.slice(0,moreImages?set.length:8).map(i=>photo(i,set)));
    $('expand').hidden=set.length<=8;
    $('expand').textContent=moreImages?'Show fewer images':'Show all '+set.length+' images';
  }
  // Lay out the central family once. Use confirmed links before possible ones
  // so a shorter, speculative path never replaces a documented relationship.
  const core = [1,56,3,2,4,5,57,10];
  const order = [...core], path = new Map(), folds = new Map(), nodes = new Map();
  const children = new Map(Object.keys(people).map(i => [Number(i),[]]));
  const given = i => names(people[i])[0].replace(/^Dr\. /,'').split(' ')[0];
  const relation = (kind,i) => {
    const f=people[i].sex==='F';
    return {parents:f?'Mother':'Father',partners:f?'Wife':'Husband',children:f?'Daughter':'Son'}[kind];
  };
  function links(i) {
    const p=people[i];
    return ['parents','partners','children'].flatMap(k=>p[k].map(j=>[j,relation(k,j)])).concat(p.other);
  }
  for(const allowTentative of [false,true]) {
    for(const i of order) {
      for(const [j,label] of links(i)) {
        if(core.includes(j)||path.has(j)||(!allowTentative && /probable|possible/i.test(label)))continue;
        path.set(j,i);
        children.get(i).push([j,label]);
        order.push(j);
      }
    }
  }
  const years = p => {
    const year = kind => p.events.find(x=>x.startsWith(kind+' · '))?.match(/\b(\d{4})\b/)?.[1];
    const b=year('Birth'),d=year('Death');
    if(b&&d)return (p.events.some(x=>x.startsWith('Birth · ABT'))?'c. ':'')+b+' – '+d;
    return b?'Born '+b:d?'Died '+d:'';
  };
  function person(i,caption) {
    const p=people[i],box=el('div','','node');
    const card=button('',()=>open('person',i),'person');
    card.dataset.person=i;
    if(caption)card.append(el('span',caption,'kin'));
    const photo=p.media.map(k=>album[k]).find(x=>x.kind==='Portrait');
    if(photo) {
      const img=el('img'); img.src=photo.file;img.alt='';img.loading='lazy';
      card.append(img);
    }
    card.append(el('span',title(i),'name'));
    const year=years(p);
    if(year)card.append(el('span',year,'life'));
    const aliases=names(p).slice(1);
    // Keep surname changes and married forms in view. Full readings, with
    // uncertain spellings and citations, open on the name.
    const short={28:'Jákob Mandel · Jákob Mendli',71:'Regina Békés · Békés Emilné',97:'Janka Kuffler · Dr. Beer Mórné',98:'Ilona Roth · Dr. Róth Márkné',11:'Born Bernát Weinberger',2:'Born Elemér Fried',3:'Born Arthur Weinberger',4:'Ilonka · Fejér Elemérné',5:'Registered as Arthur Tivadar György Fejér',6:'Born Andor Fried',35:'Later Ignácz Mándy',56:'Given name uncertain',57:'Birth surname unknown',117:'Sámuel Dezső Mándy · Likely born Sámuel Mandel'}[i];
    const forms=aliases.filter((s,k)=>/né$/.test(s)||/earlier surname|original surname|birth surname|married name|before the change/i.test(p.names[k+1][1]));
    const other=short||forms.join(' · ')||aliases[0];
    if(other)card.append(el('span',other,'aliases'));
    if(p.war)card.append(el('span',p.war.split(' · ')[0],'war'));
    if(p.media.length&&!photo)card.append(el('span',p.media.length+(p.media.length===1?' image':' images'),'counter'));
    nodes.set(i,card);
    box.append(card);
    return box;
  }
  function populate(parent,host) {
    const list=el('ul','','limbs');
    for(const [i,label] of children.get(parent)) {
      const item=el('li','','twig');
      if(/possible|probable/i.test(label))item.classList.add('tentative');
      const both=people[i].parents.length===2 && people[i].parents.includes(parent);
      const grand=label==='Grandchild'&&people[i].other.filter(([,r])=>r==='Grandmother'||r==='Grandfather').length===2;
      const pair=both?people[i].parents:grand?people[i].other.filter(([,r])=>r==='Grandmother'||r==='Grandfather').map(([j])=>j):[parent];
      const box=person(i,label+' of '+pair.map(given).join(' and '));
      item.append(box);
      // Spouses, siblings with a second recorded parent and repeated ancestors
      // share one profile. Cross-links return to its existing place in the tree.
      for(const [j,rel] of links(i)) {
        if(pair.includes(j)||path.get(j)===i||path.get(j)===parent)continue;
        if((people[i].children.includes(j)||rel==='Grandchild') && path.has(j))continue;
        const text=rel+' · '+names(people[j])[0]+' ↗';
        box.append(button(text,()=>locate(j),'cross'));
      }
      if(children.get(i).length) {
        const branch=populate(i,item);
        branch.id='kin-'+i;
        const count=branch.querySelectorAll('.person').length;
        const toggle=button('',()=>{
          const top=toggle.getBoundingClientRect().top;
          setOpen(i,branch.hidden);
          // Keep the control under the reader when a flex row splits.
          window.scrollBy(0,toggle.getBoundingClientRect().top-top);
        },'toggle');
        toggle.setAttribute('aria-controls',branch.id);
        folds.set(i,{toggle,branch,count});
        box.append(toggle);
        setOpen(i,false);
      }
      list.append(item);
    }
    host.append(list);
    return list;
  }
  function setOpen(i,expanded) {
    const {branch,toggle,count}=folds.get(i);
    if(branch.hidden===!expanded&&toggle.hasAttribute('aria-expanded'))return;
    branch.hidden=!expanded;
    toggle.setAttribute('aria-expanded',expanded);
    const action=expanded?'− Hide':'+ Show';
    toggle.textContent=action+' '+count+(count===1?' relative':' relatives');
    toggle.setAttribute('aria-label',toggle.textContent+' · '+title(i));
    updateExpand();
  }
  function updateExpand() {
    $('unfold').textContent=[...folds.values()].every(o=>!o.branch.hidden)?'Collapse all':'Expand all';
  }
  $('fried').append(person(1),person(56));
  $('szollosy').append(person(3));
  $('couple').append(person(2),person(4));
  $('doctor').append(person(5,'Their son'));
  $('younger').append(person(57,'His wife'),person(10,'His son'));
  populate(1,$('west'));populate(3,$('east'));
  if(nodes.size!==Object.keys(people).length)throw new Error('Unattached family record');
  function reveal(i) {
    for(let j=path.get(i);j;j=path.get(j))if(folds.has(j))setOpen(j,true);
  }
  function locate(i) {
    if(!$('charts').hidden)window.treeUI.showTree();
    reveal(i);
    const node=nodes.get(i);
    node.focus({preventScroll:true});
    node.scrollIntoView({block:'center',behavior:'instant'});
  }
  function inBranch(b,branch) {
    return branch==='All'||branch==='War'&&people[b].war||
      branch==='Core'&&(b<=10||[56,57,89,90].includes(b))||
      branch==='Arthur'&&([3,4,8,95].includes(b)||b>=11&&b<=27)||
      branch==='Mandel'&&(b===13||b>=28&&b<=55||b===58||b>=109&&b<=136)||
      branch==='Baranya'&&([117,123,124,125,126,131,132,133].includes(b)||b>=137&&b<=207)||
      branch==='Beer'&&(b===8||b>=95&&b<=108)||
      branch==='Bekes'&&(b>=54&&b<=74&&![56,57,58].includes(b)||b===88||b>=91&&b<=94)||
      branch==='Reichman'&&([6,7,9].includes(b)||b>=75&&b<=87);
  }
  const all=[...document.querySelectorAll('.person')].map(b=>Number(b.dataset.person));
  let hits=[],cursor=0;
  function showHit() {
    for(const id of ['previous','next'])$(id).hidden=hits.length<2;
    $('jump').hidden=!hits.length;
    $('total').textContent=hits.length?(cursor+1)+' of '+hits.length:'No match';
    if(hits.length)$('jump').textContent='Go to '+title(hits[cursor])+' ↓';
  }
  function search() {
    const q=clean($('lookup').value).split(' ').filter(Boolean);
    const branch=$('branches').value,active=q.length>0||branch!=='All';
    $('choice').textContent=$('branches').selectedOptions[0].textContent;
    hits=[];cursor=0;
    for(const i of all) {
      const p=people[i],hay=clean([...names(p),...p.queries,...p.events,title(i)].join(' '));
      const match=!!(active&&inBranch(i,branch)&&q.every(w=>hay.includes(w)));
      nodes.get(i).classList.toggle('match',match);
      if(match)hits.push(i);
    }
    for(const i of folds.keys())setOpen(i,false);
    for(const i of hits)reveal(i);
    showHit();
    if(!active)$('total').textContent=all.length+' people · Select a name for details';
  }
  $('lookup').addEventListener('input',search);
  $('branches').addEventListener('change',search);
  $('finder').onsubmit=e=>{e.preventDefault();if(hits.length)locate(hits[cursor]);};
  $('finder').onreset=()=>requestAnimationFrame(search);
  for(const [id,n] of [['previous',-1],['next',1]])$(id).onclick=()=>{cursor=(cursor+n+hits.length)%hits.length;showHit();};
  $('unfold').onclick=()=>{
    const expand=$('unfold').textContent==='Expand all';
    for(const i of folds.keys())setOpen(i,expand);
  };
  search();
  $('expand').onclick=()=>{moreImages=!moreImages;gallery();if(!moreImages)$('album').scrollIntoView();};
  document.querySelectorAll('a[data-person]').forEach(a=>a.addEventListener('click',e=>{
    if(e.ctrlKey||e.shiftKey||e.metaKey||e.altKey)return;
    e.preventDefault();open('person',a.dataset.person);
  }));
  filters('types',{All:'All',Portrait:'Portraits',Wedding:'Weddings',Place:'Places',Document:'Documents'},v=>{kind=v;moreImages=false;gallery();});
  $('album').hidden=$('people').hidden=false;
  menu.hidden=$('find-person').hidden=false;
  closeMenu();
  gallery();
  function showLinkedPerson() {
    const id=location.hash.match(/^#person-(\d+)$/)?.[1];
    if(id && people[id]) {
      locate(Number(id));
      pages.length=0;
      open('person',id);
    } else if (modal.open) close();
  }
  window.treeUI={title,years,clean,profile:i=>open('person',i)};
  window.addEventListener('hashchange',showLinkedPerson);
  showLinkedPerson();
})();
