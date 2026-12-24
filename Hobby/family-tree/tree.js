(() => {
  'use strict';
  // Saved profile, chart and relationship links can predate an identification.
  const mergedIds = {331:330, 348:330, 349:332, 346:347};
  function resolveOldLinks(){
    if(!/^#(?:person|tree|chart|fan|path)-\d+(?:-\d+)?$/.test(location.hash))return;
    const target=location.hash.replace(/\d+/g, id=>mergedIds[id]||id);
    if(target!==location.hash)history.replaceState(history.state,'',target);
  }
  resolveOldLinks();
  window.addEventListener('hashchange',resolveOldLinks);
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
  const clean = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9\u05d0-\u05ea]+/g,' ').trim();
  const names = p => [...new Set(p.names.map(n => n[0]))];
  const branchLabels = {
    1:'father of Elemér',328:'father of Béla Jeremiás',
    330:'son of Eduárd',351:'wife of Eduárd',356:'wife of Pál Vadász',
    337:'father of Jenő',347:'lawyer in Pécs',357:'father of Elek',363:'son of Elek',
    338:'mother of Jenő',350:'mother of Samu',332:'mother of Irén',372:'born 1893',375:'father of Fülöp',
    112:'mother of Gizella',336:'born 1938',345:'daughter of Dezső',
    125:'born 1910',126:'wife of Béla Somogyi',137:'born 1846',139:'born 1822',141:'died 1835',
    143:'born 1749',147:'father of János',151:'born 1882',158:'born 1902',159:'daughter of Manó',
    166:'died 1922',167:'wife of Ignác Németh',169:'wife of Kálmán Nádosy',177:'wife of Richárd Stefaics',
    183:'wife of Adolf Wieser',187:'husband of Lara',189:'son of Imre',191:'son of Emánuel',192:'died 1815',193:'daughter of Franciska',
    224:'born 1780',229:'botanist',255:'minister',242:'born 1765',243:'born 1767',
    248:'born 1782',250:'born 1787',256:'born 1710',258:'born before 1740',
    259:'born 1742',260:'born 1744',261:'born 1746',264:'born 1754',262:'born 1749',270:'born 1796',
    274:'notary in Császár',275:'minister in Dömsöd',279:'born 1792',
    41:'husband of Sarolta Mandel',317:'brother of Berta Fuchs',
    23:'born 1861',429:'born 1894',24:'born 1863',432:'born 1896',
    440:'born 1886',444:'father of the novelist',
    482:'born 1891',518:'town official in 1697',483:'born 1894',506:'priest in Kurima',
    513:'blacksmith',529:'husband of Dorottya Oszvald',484:'engineer',533:'father of the engineer',
    491:'pastor in Kuková',523:'husband of Zsófia Marcsek',502:'tailor',504:'pastor in Abos',
    521:'husband of Zsófia Kirek',503:'wife of the tailor',532:'daughter of Ádám',
    507:'pastor in Korompa',511:'furrier',519:'town judge in 1628',527:'mason and zither player',
    509:'blacksmith',515:'clerk and mason',
    544:'regimental doctor',550:'notary in Szepesolaszi',552:'born 1831',562:'husband of Elma',564:'father of István',
    574:'pharmacist in Pozsony',578:'pharmacist in Budapest',587:'pharmacist in Edelény',591:'born 1902',622:'born 1904',
    593:'postmaster in Zomba',599:'bookseller',603:'tailor in Hőgyész',612:'railway worker',
    617:'wife of József Ságvári',626:'mother of Ilona Kovács',631:'died at one',632:'younger sister',
    635:'first of two in the genealogy',637:'second of two in the genealogy',597:'daughter of Mihály',
    640:'daughter of Jenny Spiegel',642:'wife of Jenő',643:'director in Debrecen',
    644:'wife of Miksa',652:'notary in Debrecen',453:'law lecturer',449:'mining official',595:'wife of Mihály'
  };
  const title = i => branchLabels[i] ? people[i].names[0][0]+' · '+branchLabels[i] : ({36:'József Mandel · son of Ábrahám',130:'József Mandel · artist',46:'Dezső Mandel · husband of Laura',111:'Dezső Mandel · industrialist',32:'Dr. Pál Mandel',53:'Pál Mandel · younger generation',39:'Vilma Mandel · wife of Márton Mandel',50:'Vilma Mandel · wife of Miklós'}[i] || names(people[i])[0]);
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
    if(!$('grove').hidden){$('tree-query').focus();return;}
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
    const locateButton=button('Show in tree',()=>{close();requestAnimationFrame(()=>window.treeUI.grow ? window.treeUI.grow(id) : locate(id));});
    const scrollTo = selector=>()=>{
      const target=content.querySelector(selector);
      if(!target)return;
      target.focus({preventScroll:true});
      target.scrollIntoView({block:'center'});
    };
    actions.append(locateButton);
    if(!$('people').hidden)actions.append(button('Show in timeline',()=>{close();requestAnimationFrame(()=>locate(id));}));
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
      const row=el('div','','name-entry');
      const label=el('div');
      const variant=el('strong',name);
      variant.dir='auto';
      label.append(variant);
      if(note)label.append(el('small',note));
      row.append(label);
      if(refs.length) {
        const details=el('details');
        const summary=el('summary',refs.length===1?'Source':refs.length+' sources');
        summary.setAttribute('aria-label',summary.textContent+' for '+name);
        details.append(summary);
        for(const key of refs) {
          const [title,paths]=sources[key];
          const cite=el('small');
          cite.append(paths.length?link(title,paths[0].startsWith('archive/')?paths.at(-1):paths[0]):title);
          details.append(cite);
        }
        row.append(details);
      }
      variants.append(row);
    }
    content.append(variants);
    for(const s of [...p.events,...p.notes])content.append(el('p',s));
    const household=home.get(id);
    const marriages=unionsOf(household).filter(g=>g.ids.includes(id));
    for(const g of marriages){
      const other=g.ids.find(i=>i!==id);
      const marriage=el('div','','relations');
      marriage.append(el('strong',g.union),related(other));
      content.append(marriage);
    }
    if(p.section)content.append(link('Read the family history →','archive/research.html#'+p.section));
    if(id===4 || id===13)content.append(el('p','Arthur was Ilona’s father. Róza’s maternity for Ilona is unverified.'));
    for(const [key,label] of [['parents','Parents recorded'],['partners','Spouse'],['children','Children'],['siblings','Shared parent']]) {
      if(!p[key].length||key==='partners'&&marriages.length)continue;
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
    if(p.grave) {
      const row=el('div','','relations graves');
      row.append(el('strong','Debrecen Jewish Cemetery'));
      p.grave.forEach((url,j)=>{
        const a=link('Photograph '+(j+1)+' ↗',url);
        a.target='_blank';
        a.rel='noopener noreferrer';
        row.append(a);
      });
      content.append(el('h3','Gravestone photographs'),row);
    }
    const forms=p.queries.filter(q=>q.endsWith('né')&&!names(p).includes(q));
    if(forms.length) content.append(el('p','Possible married forms for searching only · '+forms.join(' · '),'credits'));
    content.append(el('h3','Sources'));
    for(const key of p.refs) {
      const [name,refs]=sources[key];
      const row=el('p','','reference');
      const path=refs[0];
      if(path?.endsWith('.json')) row.append(name,' · ',link('Cemetery record (JSON)',path));
      else row.append(path?link(name,path):name);
      if(path?.startsWith('https://gis.erda.hu/'))row.append(' · ',link('Search cemetery',refs.at(-1)));
      else for(const [i,url] of refs.entries()){
        if(!i)continue;
        const yv=url.match(/yadvashem\.org\/en\/names\/(\d+)/);
        const label=url.endsWith('.json')?'Cemetery record '+(i+1)+' (JSON)':
          url==='https://database.budapestjewishcemetery.com/'?'Search cemetery':yv?'Yad Vashem '+yv[1]:url.endsWith('.xls')?'Download index (XLS)':refs.length>2?'Online source '+i:'Online source';
        row.append(' · ',link(label,url));
      }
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
  // Timeline layout and profile buttons
  const years = p => {
    // Only read the date field. A note can mention conflicting years.
    const year = kind => p.events.find(x=>x.startsWith(kind+' · '))?.split(' · ')[1]
      ?.match(/^(?:(?:AFT|BEF|ABT|CAL|EST) )?(?:(?:\d\d? )?[A-Z]{3} )?(\d{4})$/)?.[1];
    const b=year('Birth'),d=year('Death')||year('Murdered in the Shoah')||year('Shoah victim');
    const born=p.events.some(x=>x.startsWith('Birth · ABT '))?'c. '+b:b;
    if(b&&d)return born+' – '+d;
    return b?'Born '+born:d?'Died '+d:'';
  };
  function person(i,caption) {
    const p=people[i],box=el('div','','node');
    const card=button('',()=>open('person',i),'person');
    card.dataset.person=i;
    if(caption)card.append(el('span',caption,'kin'));
    const photo=p.media.map(k=>album[k]).find(x=>x.kind==='Portrait'&&x.ids.length===1);
    if(photo) {
      const img=el('img'); img.src=photo.file;img.alt='';img.loading='lazy';
      card.append(img);
    }
    const year=years(p);
    // Keep repeated names distinct in links without printing a life year twice.
    const datedLabel=branchLabels[i]?.match(/^(?:born|died) (\d{4})$/);
    const heading=datedLabel&&year.includes(datedLabel[1])?names(p)[0]:title(i);
    card.append(el('span',heading,'name'));
    if(year)card.append(el('span',year,'life'));
    const other=alias(i);
    if(other&&clean(other)!==clean(branchLabels[i]||''))card.append(el('span',other,'aliases'));
    if(p.war)card.append(el('span',p.war.split(' · ')[0],'war'));
    if(p.media.length&&!photo)card.append(el('span',p.media.length+(p.media.length===1?' image':' images'),'counter'));
    nodes.set(i,card);
    box.append(card);
    return box;
  }
  function alias(i){
    const p=people[i],aliases=names(p).slice(1);
    // Keep surname changes and married forms in view. Full readings, with
    // uncertain spellings and citations, open on the name.
    const short={69:'Békés Mártonné',78:'Erzsébet Reichmann · Frisch Manóné · Friss Manóné',89:'Weisz Károlyné · Weiss Károlyné',90:'Karl Weisz · Károly Weiss',330:'ifj. Mandl Pál · Szécskeresztúr',332:'Mariska Holländer · Mária Hollender',347:'Lawyer in Pécs',345:'Erzsike · Dr. Mandel Károlyné',379:'Dr. Béla Holländer',383:'Earlier Géza Holländer',385:'Ilonka Holländer · Dr. Fűrész Viktorné',389:'Earlier Mária Hollaender · Gyenes Péterné · Jánossy Ferencné',350:'Mother of Samu',327:'Possible brother of Elemér',328:'Possibly Elemér’s father',329:'Possibly Elemér’s mother',321:'Indexed as Cornell E. Szolloy · possibly Cornell Szollosy',322:'Possibly Leonor M. Emery',324:'Jean Emery · Mrs. Cornell Emery',84:'Possibly Klára Fejér · Kiss Elemérné',85:'Possibly Lívia Friss · Dr. Fáy Endréné',292:'Özv. Dr. Schultz Henrikné · Dr. Fenyő Sománé',293:'Earlier Sándor Mandel',294:'Earlier György Mandel',32:'Birth year disputed',28:'Jákob Mandel · Jákob Mendli',71:'Regina Békés · Békés Emilné',97:'Janka Kuffler · Dr. Beer Mórné',98:'Ilona Roth · Dr. Róth Márkné',11:'Born Bernát Weinberger',2:'Born Elemér Fried',3:'Born Arthur Weinberger',4:'Ilonka · Fejér Elemérné',5:'Registered as Arthur Tivadar György Fejér',6:'Born Andor Fried',35:'Later Ignácz Mándy',56:'Given name uncertain',57:'Birth surname unknown',117:'Sámuel Dezső Mándy · Likely born Sámuel Mandel'}[i];
    const forms=aliases.filter((s,k)=>/né$/.test(s)||/earlier surname|original surname|birth surname|married name|before the change/i.test(p.names[k+1][1]));
    return short||forms.join(' · ')||aliases.find(s=>clean(s)!==clean(names(p)[0]));
  }
  // A row is a documented couple, a pair of parents, or one person.
  // Never join a child to the second spouse just because the pair is shown.
  const {timeline,events}=window.familyArchive;
  function unionsOf(g){return g?.unions||(g?.union?[g]:[]);}
  const nodes=new Map(),home=new Map(),rowFor=new Map();
  const births=new Map(events.filter(e=>e.kind==='Birth').map(e=>[e.ids[0],e]));
  const principal=new Set([1,56,11,12,3,13,2,4,5,57,10]);
  for(const g of timeline)for(const id of g.ids)home.set(id,g);
  const familyName=i=>names(people[i])[0];
  function jumpLink(label,id,cls){
    const target=button(label,()=>locate(id),cls);
    target.dataset.target=id;
    return target;
  }
  const arrows=(ids,side='up')=>{
    const nav=el('div','','generation '+side);
    nav.setAttribute('role','group');
    nav.setAttribute('aria-label',side==='up'?'Parents':'Children');
    for(const id of ids){
      const repeated=ids.some(j=>j!==id&&familyName(j)===familyName(id));
      nav.append(jumpLink((side==='up'?'↑ ':'↓ ')+(repeated?title(id):familyName(id)),id,'connection'));
    }
    return nav;
  };
  function addPartners(host,g,forEvent=false){
    const paired=g.ids.length===2;
    const pair=el('div','',paired?'partners':g.unions?'marriages':'individual');
    const extended=g.ids.length>3;
    if(extended)pair.classList.add('extended');
    if(g.family===3&&!forEvent)pair.id='couple';
    for(const id of g.ids){
      if(!extended&&g.unions&&pair.childElementCount){
        const union=g.unions[g.ids.indexOf(id)-1];
        const line=el('div','','union');
        line.append(el('span','','rings'),el('span',union.union));
        pair.append(line);
      }
      if(forEvent){
        pair.append(related(id));
      }else{
        const node=person(id);node.dataset.id=id;
        const p=people[id];
        if(p.parents.length)node.prepend(arrows(p.parents));
        const sibling=p.other.some(([j,role])=>/^(Sister|Brother)$/.test(role)&&j<id);
        const other=p.other.filter(([j,role])=>role==='Probable match' || role==='Possible match' || /father|mother/i.test(role)&&!p.parents.length ||
          j<id&&(/^(Sister|Brother)$/.test(role)||!sibling&&/^(Brother|Sister)-in-law$/.test(role)));
        // All cross-links share a single subgrid cell under this person.
        const links=el('div','','cross-links');
        for(const [j,label] of other){
          const a=jumpLink(label+' · '+familyName(j),j,'connection');
          if(/probable|possible/i.test(label))a.classList.add('tentative');
          links.append(a);
        }
        if(other.length)node.append(links);
        pair.append(node);
      }
    }
    if(extended)for(const union of g.unions){
      const line=el('div','','union');
      line.dataset.couple=union.ids.join(' ');
      line.append(el('span','','rings'),el('span',union.ids.map(familyName).join(' & ')+' · '+union.union));
      pair.append(line);
    }
    if(paired){
      const marker=el('span','',g.parentsOnly?'common-child':'rings');
      marker.setAttribute('aria-hidden','true');
      pair.insertBefore(marker,pair.lastChild);
    }
    host.append(pair);
    if(!paired||forEvent)return;
    const label=g.family===3?link(g.union,'archive/sources/EPA04772_zemplen_1914_014.pdf#page=2'):el('span',g.union);
    label.className='union';
    host.append(label);
  }
  function household(g){
    const row=el('div','','household');
    if(g.family)row.dataset.family=g.family;
    if(g.ids.some(i=>principal.has(i)))row.classList.add('main-line');
    const first=g.ids.map(id=>births.get(id)).filter(Boolean).sort((a,b)=>a.key[0]-b.key[0])[0];
    const when=el('div',first?first.date.replace(/.*?(\d{4})$/,'$1'):'','time');
    if(first?.date.startsWith('c.')){
      when.classList.add('approximate');
      when.textContent='c. '+when.textContent;
    }
    if(!first){when.classList.add('undated');when.setAttribute('aria-label','Birth year unknown');}
    row.append(when);
    const box=el('div','','house');
    addPartners(box,g);
    // Keep solo and joint children in separate groups, including the two
    // different lines from Arthur and from Dr. György Artur Fejér.
    const childIds=[...new Set(g.ids.flatMap(i=>people[i].children))];
    for(const subset of [...unionsOf(g).map(u=>u.ids),...g.ids.map(id=>[id])]){
      const ids=childIds.filter(i=>people[i].parents.length===subset.length&&subset.every(k=>people[i].parents.includes(k)));
      if(!ids.length)continue;
      const nav=arrows(ids,'down');
      const partial=subset.length!==g.ids.length;
      const kin=ids.length===1?'Child':'Children';
      const text=partial?kin+' of '+subset.map(familyName).join(' and '):kin;
      nav.prepend(el('span',text,'kin'));
      if(partial)nav.classList.add('one-parent');
      box.append(nav);
    }
    for(const id of g.ids)rowFor.set(id,row);
    const wire=document.createElementNS('http://www.w3.org/2000/svg','svg');
    wire.setAttribute('class','branch-wire');
    wire.setAttribute('aria-hidden','true');
    wire.setAttribute('viewBox','0 0 100 34');
    wire.setAttribute('preserveAspectRatio','none');
    wire.append(document.createElementNS(wire.namespaceURI,'path'));
    wire.setAttribute('hidden','');
    box.append(wire);
    row.append(box);return row;
  }
  const groups=[];
  let run;
  for(const g of timeline){
    const dated=g.ids.some(id=>births.has(id));
    // Keep the main family visible even when the undated branches are folded.
    const fold=!dated&&!g.ids.some(id=>principal.has(id));
    if(!run||!fold||!run.fold){
      run={fold,rows:[],container:el('div','','interval')};
      groups.push(run);$('households').append(run.container);
    }
    const row=household(g);
    run.rows.push({row,ids:g.ids});
    run.container.append(row);
  }
  function expand(run,state){
    run.open=state;
    for(const {row} of run.rows)row.hidden=!state;
    if(!run.toggle)return;
    run.toggle.setAttribute('aria-expanded',String(state));
    run.toggle.textContent=(state?'− ':'+ ')+run.label;
  }
  const folds=groups.filter(r=>r.fold);
  for(const [n,r] of folds.entries()){
    const ids=r.rows.flatMap(x=>x.ids);
    const label=ids.length===1?familyName(ids[0]):ids.length+' relatives';
    r.label=n===0?label+' · earlier generations':label+' · births undated';
    r.toggle=button('',()=>{
      const y=r.toggle.getBoundingClientRect().top;
      expand(r,!r.open);syncControls();
      window.scrollBy(0,r.toggle.getBoundingClientRect().top-y);
    },'period');
    r.toggle.setAttribute('aria-controls',r.rows.map(({row},j)=>row.id='period-'+n+'-'+j).join(' '));
    r.container.prepend(r.toggle);
    expand(r,false);
  }
  // Guests may also be named in the caption. Only associate a photograph
  // with the wedding of the identified couple.
  const weddingMedia=new Map([
    [142,['archive/images/mandel-wedding-zemplen-1903.png','archive/images/mandel-wedding-egyenloseg-1903.png','archive/images/mandel-wedding-naplo-1903.png']],
    [40,['archive/images/tivadar-1906.png']],
    [3,['archive/sources/wedding.png']],
    [37,['archive/images/fried-weisz-1907.png']],
    [87,['archive/images/paul-note.png']],
    [88,['archive/images/sipos-note.png']],
    [91,['archive/images/alice-note.png']],
    [55,['archive/images/jeszenszky-somogyi-1933.jpg','archive/images/bukkosd-procession-1933.jpg','archive/images/bukkosd-church-1933.jpg']]
  ]);
  const datedRows=events.map(e=>{
    const row=el('div','','household event');
    const [year]=e.key;
    row.dataset.year=year;
    const stamp=el('div','','time');
    if(e.date.startsWith('c.'))stamp.classList.add('approximate');
    stamp.append(el('strong',e.date.startsWith('c.')?'c. '+year:String(year)));
    const day=e.date.replace(/(?:c\. )?\d{4}$/,'').trim();
    if(day)stamp.title=e.date;
    row.append(stamp);
    const box=el('div','','house');
    const status=e.kind==='Death'&&people[e.ids[0]].war?.split(' · ')[0];
    const what=status==='Murdered in the Shoah'?status:status==='Shoah victim'?'Reported death in the Shoah':({88:'Wedding announced for'})[e.group]||e.kind;
    box.append(el('span',[what,day].filter(Boolean).join(' · '),'event-kind'));
    if(e.kind==='Marriage'){
      addPartners(box,unionsOf(home.get(e.ids[0])).find(g=>g.family===e.group),true);
      const media=(weddingMedia.get(e.group)||[]).map(file=>album.findIndex(a=>a.file===file)).filter(n=>n>=0);
      if(media.length){
        const view=button('',()=>open('image',media[0],media),'event-image');
        const img=el('img');
        img.loading='lazy';img.src=album[media[0]].file;img.alt='';
        const size=({3:[657,255],37:[811,190],40:[741,186],55:[2138,956],87:[822,545],88:[885,168],91:[931,314]})[e.group];
        if(size)[img.width,img.height]=size;
        view.append(img,el('span',media.length===1?'View wedding notice':'View '+media.length+(e.group===142?' wedding notices':' wedding photos')));
        box.append(view);
      }
    }else{
      const i=e.ids[0];
      box.append(related(i));
      if(e.kind==='Birth'&&people[i].parents.length)box.append(arrows(people[i].parents));
    }
    if(e.place)box.append(el('span',e.place,'kin'));
    row.append(box);$('dated').append(row);
    return {row,e};
  });
  let eventMode=false,direct=false;
  // Only draw across consecutive households with a single, recorded child
  // link. For longer jumps keep the named parent and child buttons.
  const drawn=[];
  function connectGenerations(){
    for(const n of drawn.splice(0)){
      n.row.classList.remove('linked');
      n.next.classList.remove('continued');
      n.up.classList.remove('via-wire');
      n.nav.classList.remove('via-wire');
      n.wire.setAttribute('hidden','');
    }
    let prev;
    for(const r of groups){
      if(r.container.hidden)continue;
      if(r.toggle&&!r.toggle.hidden)prev=null;
      for(const item of r.rows){
        if(item.row.hidden)continue;
        const {row:next,ids}=item;
        const current=prev;
        prev=item;
        // A remarriage has two different child connectors. Retain the
        // named links instead of drawing a single line from the middle.
        if(!current||current.ids.length>2||ids.length>2)continue;
        const {row}=current;
        const navs=row.querySelectorAll('.down:not([hidden])');
        if(navs.length!==1)continue;
        const nav=navs[0], links=nav.querySelectorAll('.connection:not([hidden])');
        if(links.length!==1)continue;
        const id=Number(links[0].dataset.target);
        if(!ids.includes(id))continue;
        const up=next.querySelector('.node[data-id="'+id+'"] .up');
        if(!up)continue;
        const wire=row.querySelector('.branch-wire');
        const to=ids.length===1?50:ids[0]===id?23:77;
        wire.firstElementChild.setAttribute('d','M50 0 V17 H'+to+' V34');
        wire.removeAttribute('hidden');
        row.classList.add('linked');
        next.classList.add('continued');
        up.classList.add('via-wire');
        nav.classList.add('via-wire');
        drawn.push({row,next,up,nav,wire});
      }
    }
  }
  function syncControls(){
    const filtering=$('branches').value!=='All'||!!$('lookup').value.trim();
    $('unfold').disabled=eventMode||direct||filtering;
    $('finder').classList.toggle('searching',filtering);
    $('unfold').textContent=folds.every(r=>r.open)?'Collapse all':'Expand all';
    $('byFamily').setAttribute('aria-pressed',String(!eventMode));
    $('byDate').setAttribute('aria-pressed',String(eventMode));
    $('directLine').setAttribute('aria-pressed',String(direct));
    $('households').hidden=eventMode;
    $('dated').hidden=!eventMode;
    if(!eventMode)connectGenerations();
    $('chronology-note').textContent=eventMode?
      'Births, marriages, name changes and deaths in date order. Select a name to open the record.':
      'Oldest first by the earlier birth in each couple. Open circles mark unknown years. Follow the arrows to relatives.';
  }
  function locate(i) {
    if(!$('charts').hidden)window.treeUI.showTree();
    if(eventMode)changeOrder(false);
    const row=rowFor.get(i);

    if(row.parentElement.hidden||row.dataset.filtered==='true'){
      $('lookup').value='';$('branches').value='All';direct=false;
      search();
    }
    if(['#timeline','#line','#line-timeline'].includes(location.hash))history.replaceState(null,'',direct?'#line':'#people');
    const r=folds.find(f=>f.container===row.parentElement);
    if(r&&!r.toggle.hidden)expand(r,true);
    syncControls();
    const node=nodes.get(i);
    node.focus({preventScroll:true});
    node.scrollIntoView({block:'center',behavior:'instant'});
  }
  function inBranch(b,branch) {
    return branch==='All'||branch==='War'&&people[b].war||
      branch==='Core'&&(b<=10||[56,57,89,90,327,328,329].includes(b))||
      branch==='Arthur'&&([3,4,8,95].includes(b)||b>=11&&b<=27||b>=208&&b<=217||b>=321&&b<=326||b===464||b===465)||
      branch==='Kun'&&people[b].section==='kun'||
      branch==='Gerenday'&&(b===25||b>=215&&b<=283)||
      branch==='Mandel'&&(b===13||b>=28&&b<=55||b===58||b>=109&&b<=136||b>=284&&b<=287||b>=291&&b<=318||b>=330&&b<=426)||
      branch==='Baranya'&&([117,123,124,125,126,131,132,133].includes(b)||b>=137&&b<=207)||
      branch==='Beer'&&(b===8||b>=95&&b<=108||b===319||b===320)||
      branch==='Bekes'&&(b>=54&&b<=74&&![56,57,58].includes(b)||b===88||b>=91&&b<=94||b>=288&&b<=290)||
      branch==='Reichman'&&([6,7,9].includes(b)||b>=75&&b<=87);
  }
  const all=[...document.querySelectorAll('.person')].map(b=>Number(b.dataset.person));
  let hits=[],cursor=0;
  function showHit() {
    for(const id of ['previous','next'])$(id).hidden=hits.length<2;
    $('jump').hidden=!hits.length;
    $('total').textContent=hits.length?(cursor+1)+' of '+hits.length:'No match';
    if(eventMode){
      const count=datedRows.filter(item=>!item.row.hidden).length;
      $('total').textContent=count+' recorded event'+(count===1?'':'s')+(hits.length?' · '+(cursor+1)+' of '+hits.length+' people':'');
    }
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
    const set=new Set(hits);
    const matches=id=>(!direct||principal.has(id))&&(!active||set.has(id));
    for(const run of groups){
      if(run.toggle)run.toggle.hidden=active||direct;
      let any=false;
      for(const {row,ids} of run.rows){
        const show=ids.some(matches);
        row.dataset.filtered=String(!show);
        row.hidden=!show||(run.fold&&!run.open&&!active&&!direct);
        any ||= show;
      }
      run.container.hidden=!any;
    }
    for(const nav of document.querySelectorAll('#households .down')){
      const links=nav.querySelectorAll('.connection');
      for(const link of links)link.hidden=direct&&!principal.has(Number(link.dataset.target));
      nav.hidden=![...links].some(link=>!link.hidden);
    }
    for(const {row,e} of datedRows)row.hidden=!e.ids.some(matches);
    syncControls();
    showHit();
    if(!eventMode&&!active)$('total').textContent=(direct?principal.size:all.length)+' people';
  }
  function changeOrder(dates){
    eventMode=dates;
    const hash=direct?(eventMode?'#line-timeline':'#line'):(eventMode?'#timeline':'#people');
    if(location.hash!==hash)history.replaceState(null,'',hash);
    search();
  }
  $('byDate').onclick=()=>changeOrder(true);
  $('byFamily').onclick=()=>changeOrder(false);
  $('directLine').onclick=()=>{
    direct=!direct;$('lookup').value='';$('branches').value='All';
    changeOrder(eventMode);
  };
  function editSearch(){direct=false;changeOrder(eventMode);}
  $('lookup').addEventListener('input',editSearch);
  $('branches').addEventListener('change',editSearch);
  $('finder').onsubmit=e=>{e.preventDefault();if(hits.length)locate(hits[cursor]);};
  $('finder').onreset=()=>requestAnimationFrame(()=>{
    direct=false;
    for(const r of folds)expand(r,false);
    changeOrder(false);
  });
  for(const [id,n] of [['previous',-1],['next',1]])$(id).onclick=()=>{cursor=(cursor+n+hits.length)%hits.length;showHit();};
  $('unfold').onclick=()=>{
    const state=!folds.every(f=>f.open);
    for(const r of folds)expand(r,state);
    syncControls();
  };
  function routeTime(){
    if(!['#timeline','#line','#line-timeline','#people','#tree',''].includes(location.hash))return;
    if(['#timeline','#line','#line-timeline'].includes(location.hash))window.treeUI?.showTree?.();
    eventMode=location.hash.endsWith('timeline');
    direct=location.hash.startsWith('#line');
    search();
  }
  window.addEventListener('hashchange',routeTime);
  if(['#timeline','#line','#line-timeline'].includes(location.hash))routeTime();
  else search();

  $('expand').onclick=()=>{moreImages=!moreImages;gallery();if(!moreImages)$('album').scrollIntoView();};
  document.querySelectorAll('a[data-person]').forEach(a=>a.addEventListener('click',e=>{
    if(e.ctrlKey||e.shiftKey||e.metaKey||e.altKey)return;
    e.preventDefault();open('person',a.dataset.person);
  }));
  filters('types',{All:'All',Portrait:'Portraits',Wedding:'Weddings',Place:'Places',Grave:'Graves',Document:'Documents'},v=>{kind=v;moreImages=false;gallery();});
  $('album').hidden=$('people').hidden=false;
  menu.hidden=$('find-person').hidden=false;
  closeMenu();
  gallery();
  function showLinkedPerson() {
    const id=location.hash.match(/^#person-(\d+)$/)?.[1];
    if(id && people[id]) {
      if(!window.treeUI?.grow)locate(Number(id));
      pages.length=0;
      open('person',id);
    } else if (modal.open) close();
  }
  window.treeUI={title,years,clean,alias,profile:i=>open('person',i)};
  window.addEventListener('hashchange',showLinkedPerson);
  showLinkedPerson();
})();
