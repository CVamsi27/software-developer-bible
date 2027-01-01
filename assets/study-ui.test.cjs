/* DOM behavior tests; install jsdom outside the repo and set NODE_PATH. */
const {test} = require('node:test');
const assert = require('node:assert/strict');
const {JSDOM} = require('jsdom');
const fs = require('node:fs');
const path = require('node:path');
const root = path.join(__dirname, '..');
const chapter='/10-frontend/10.1-javascript/01-execution-and-scope/10.1.1.05-lexical-environment.html';
const next=chapter.replace('05-lexical-environment','06-closures');
const revision=chapter.slice(0,chapter.lastIndexOf('/')+1)+'REVISION.html';
const paths=[chapter,next,revision,'/INDEX.html'];
function boot(html, route, scripts, setup){
 const dom=new JSDOM(html,{url:'https://study.buildora.work'+route,runScripts:'outside-only',pretendToBeVisual:true});
 const w=dom.window; w.StudyPublishedPaths=paths; w.matchMedia=()=>({matches:false,addEventListener(){}}); w.scrollTo=()=>{};
 if(setup)setup(w);
 for(const script of ['study-state.js','roadmap-return.js',...scripts]){
  const p=path.join(__dirname,script); if(fs.existsSync(p))w.eval(fs.readFileSync(p,'utf8'));
 }
 w.document.dispatchEvent(new w.Event('DOMContentLoaded'));
 return dom;
}
const article='<main><div class="post-content"><p><a href="#"><img alt="Section" src="https://img.shields.io/badge/section-JavaScript-blue"></a></p><h1>Lexical Environment</h1><h2 id="definition">Definition</h2><p>Original prose.</p><h2 id="first-principles">First Principles</h2><p>Reasoning.</p><h2 id="summary">Summary</h2><p>Authored summary.</p><h2 id="see-also">See Also</h2><a href="REVISION.html">Category revision</a><p><a href="'+next+'">Next: Closures →</a></p></div></main>';
test('the mobile up-arrow shares the audio context row and keeps its existing action',()=>{
 const dom=boot(article+'<button class="back-to-top visible" aria-label="Back to top">Up</button>',chapter,['read-aloud.js'],w=>{
  w.matchMedia=q=>({matches:q==='(max-width: 959px)',addEventListener(){}});
  w.document.querySelector('.back-to-top').addEventListener('click',()=>{w.usedBackToTop=true;});
 });
 const w=dom.window,arrow=w.document.querySelector('.back-to-top');
 assert.equal(arrow.parentElement.className,'read-aloud-context');
 arrow.click();assert.equal(w.usedBackToTop,true);dom.window.close();
});
test('reader keeps metadata and leaves authored next and revision navigation in one place',()=>{
 const dom=boot(article,chapter,['reading-ui.js']); const d=dom.window.document;
 assert.equal(d.querySelector('select[aria-label="Reading width"]'),null,'reader width stays at the comfortable measure');
 assert.equal(d.querySelector('.reader-meta-section').textContent,'JavaScript');
 assert.equal(d.querySelector('.chapter-details img'),null,'metadata does not depend on third-party badge images');
 assert.equal(d.querySelector('.study-continuation'),null,'No mirrored chapter navigation is generated');
 assert.equal([...d.querySelectorAll('a[href*="closures"]')].length,1,'The authored Next link appears once');
 assert.equal([...d.querySelectorAll('a[href*="REVISION"]')].length,1,'The authored revision link appears once');
 dom.window.close();
});
test('reader shows the roadmap return link only with valid roadmap context',()=>{
 const plain=boot(article,chapter,['reading-ui.js']),plainDoc=plain.window.document;
 assert.equal(plainDoc.querySelector('.roadmap-return'),null,'No personal roadmap link without context');
 plain.window.close();
 for(const [date,task] of [['2026-10-12','germany:2026:day:2026-10-12'],['2026-10-26','fullstack:2026-10-26:day:2026-10-26']]){
  const dom=boot(article,chapter+'?roadmapDate='+date+'&roadmapTask='+encodeURIComponent(task),['reading-ui.js']),d=dom.window.document;
  const back=d.querySelector('.reader-breadcrumb .roadmap-return');
  assert.ok(back,'Breadcrumb return link appears with roadmap context');
  assert.equal(back.textContent,'Return to personal roadmap');
  assert.equal(new URL(back.href).origin,'https://personal.buildora.work');
  assert.equal(new URL(back.href).searchParams.get('date'),date);
  assert.equal(new URL(back.href).searchParams.get('task'),task);
  dom.window.close();
 }
});
test('indexes get no chapter width or narration controls',()=>{
 const dom=boot(article,'/INDEX.html',['reading-ui.js','read-aloud.js']);
 assert.equal(dom.window.document.querySelector('.read-aloud'),null);
 assert.equal(dom.window.document.querySelector('[aria-label="Reading width"]'),null); dom.window.close();
});
test('index badges become readable text chips without third-party images',()=>{
 const html='<main><div class="post-content"><h1>Index</h1><p><a href="lanes/INDEX.html"><img src="https://img.shields.io/badge/lanes-2-blue" alt="Lanes"></a><a href="#stacks"><img src="https://img.shields.io/badge/stacks-7-green" alt="Stacks"></a><a href="#"><img src="https://img.shields.io/badge/GoF%20Coverage-23%2F23-success" alt="GoF Coverage"></a></p><p>Authored prose.</p></div></main>';
 const dom=boot(html,'/INDEX.html',['reading-ui.js']),d=dom.window.document;
 const chips=[...d.querySelectorAll('.index-chip')];
 assert.deepEqual(chips.map(chip=>chip.textContent),['Lanes 2','Stacks 7','GoF Coverage 23/23']);
 assert.equal(new URL(chips[0].getAttribute('href'),dom.window.location.href).pathname,'/lanes/INDEX.html');
 assert.equal(chips[2].tagName,'SPAN');
 assert.equal(d.querySelector('.post-content img'),null);
 assert.equal(d.querySelector('.post-content p').textContent,'Authored prose.');
 dom.window.close();
});
test('revision reveal preserves complete answers and uncertain authored blocks',()=>{
 const html='<div class="post-content"><h1>Revision</h1><h2>Topic</h2><p>Source: chapter</p><p><strong>Q:</strong> Explain?</p><p><strong>A:</strong> First paragraph.</p><p>Second paragraph.</p><pre><code>answer()</code></pre><ul><li>Boundary.</li></ul><p><strong>Q:</strong> Unanswered?</p><p>Keep this visible.</p><h2>Another topic</h2></div>';
 const dom=boot(html,revision,['revision-ui.js']); const d=dom.window.document;
 assert.equal(d.querySelectorAll('.revision-answer').length,1);
 assert.equal(d.querySelector('.revision-answer pre').textContent,'answer()');
 assert.equal(d.querySelector('.revision-answer li').textContent,'Boundary.');
 assert.ok(d.querySelector('.revision-answer').textContent.includes('Second paragraph.'));
 d.querySelector('[data-reveal-all]').click(); assert.equal(d.querySelector('.revision-answer').open,true);
 assert.ok([...d.querySelectorAll('.post-content > p')].some(p=>p.textContent==='Keep this visible.'));dom.window.close();
});
test('published Markdown badge links open the reader and preserve queries and fragments',()=>{
 const html='<div class="post-content"><h1>Index</h1><p><a href="../INDEX.md?from=badge#stacks">Library</a><a href="https://github.com/example/INDEX.md">Repository</a><a href="removed.md">Removed source</a></p></div>';
 const dom=boot(html,'/topics/INDEX.html',['reading-ui.js']);
 const links=dom.window.document.querySelectorAll('.post-content a');
 assert.equal(links[0].href,'https://study.buildora.work/INDEX.html?from=badge#stacks');
 assert.equal(links[1].href,'https://github.com/example/INDEX.md');
 assert.equal(links[2].href,'https://study.buildora.work/topics/removed.md','Excluded files cannot become invented routes');
 dom.window.close();
});
test('interview practice remains separate from revision reveal',()=>{
 const dom=boot('<div class="post-content"><p><strong>Q:</strong> Question?</p><p><strong>A:</strong> Answer.</p></div>',chapter.replace('05-lexical-environment','11-interview-questions'),['revision-ui.js']);
 assert.equal(dom.window.document.querySelector('details'),null);dom.window.close();
});
test('interview banks get the reader and listening tools without becoming learning resume records',()=>{
 const route=chapter.replace('05-lexical-environment','11-interview-questions');
 const dom=boot(article,route,['reading-ui.js','read-aloud.js','revision-ui.js'],w=>{w.StudyPublishedPaths=[...paths,route];});
 const d=dom.window.document;
 assert.ok(d.querySelector('.reader-breadcrumb'));
 assert.ok(d.querySelector('.chapter-outline'));
 assert.ok(d.querySelector('.read-aloud'));
 assert.equal(d.querySelector('.revision-answer'),null);
 assert.equal(dom.window.StudyState.isLearningPath(route),false);
 dom.window.close();
});
test('resume validates catalog and strips unrelated fields; denied storage still works in memory',()=>{
 const dom=boot('',chapter,[]);const w=dom.window;
 const fallback={read:()=>null,write:()=>false,clear:()=>null};
 const store=w.StudyState?.createStore({getItem(){throw Error('denied')},setItem(){throw Error('denied')},removeItem(){throw Error('denied')}},paths)||fallback;
 store.write({version:1,path:chapter,anchor:'summary',title:'Lexical Environment',section:'Summary',savedAt:Date.now(),query:'secret',roadmapTask:'private'});
 const record=store.read();assert.equal(record?.path,chapter);assert.equal(record.query,undefined);assert.equal(record.roadmapTask,undefined);
 const old=store.clear();assert.equal(store.read(),null);store.write(old);assert.equal(store.read().anchor,'summary');
 assert.equal(store.write({...old,path:'/auth/login.html'}),false);
 assert.equal(store.write({...old,path:'/removed.html'}),false);
 assert.equal(store.write({...old,version:2}),false);dom.window.close();
});
test('search filters material, clears filters without clearing query and restores Back state',()=>{
  let html=fs.readFileSync(path.join(root,'search.html'),'utf8').replace(/<script\b[^>]*>[\s\S]*?<\/script>/g,'');
  const rows=[{p:chapter.slice(1),t:'Scope lesson',s:'JavaScript',c:'Core',g:['concept'],m:15},{p:revision.slice(1),t:'Scope revision',s:'JavaScript',c:'Reference',g:['revision'],m:4},{p:'other.html',t:'Other topic',s:'Node.js',c:'Core',g:[],m:5}];
  const dom=boot(html,'/search.html?q=scope',['search-ui.js'],w=>{w.__SDB_SEARCH_DATA__=rows;w.StudyPublishedPaths=rows.map(r=>'/'+r.p);});const w=dom.window,d=w.document;
  assert.equal(d.querySelector('#search-status').hidden,true,'Loading status is cleared after catalog readiness');
  const material=d.querySelector('#material');assert.ok(material,'Material filter is available');
 material.value='revision';material.dispatchEvent(new w.Event('change'));
 assert.equal(d.querySelectorAll('.search-result').length,1);assert.ok(d.querySelector('.search-result').textContent.includes('Scope revision'));
 d.querySelector('[data-clear-filters]').click();
 assert.equal(d.querySelector('#q').value,'scope');assert.equal(d.querySelectorAll('.search-result').length,2);
 w.history.replaceState(null,'','?q=scope&material=revision');w.dispatchEvent(new w.PopStateEvent('popstate'));
 assert.equal(material.value,'revision');assert.equal(d.querySelectorAll('.search-result').length,1);dom.window.close();
});
test('revision search distinguishes categories with the same authored title',()=>{
  let html=fs.readFileSync(path.join(root,'search.html'),'utf8').replace(/<script\b[^>]*>[\s\S]*?<\/script>/g,'');
  const rows=['01-foundations','02-frameworks'].map(group=>({p:'50-quality/50.1-testing/'+group+'/REVISION.html',t:'Testing — Section Revision',s:'Testing',c:'Reference',g:['revision'],m:2}));
  const dom=boot(html,'/search.html?material=revision',['search-ui.js'],w=>{w.__SDB_SEARCH_DATA__=rows;w.StudyPublishedPaths=rows.map(r=>'/'+r.p);});
 assert.deepEqual([...dom.window.document.querySelectorAll('.result-context')].map(p=>p.textContent),['Testing / Foundations','Testing / Frameworks']);
 dom.window.document.querySelector('#q').value='foundations';
 dom.window.document.querySelector('#q').dispatchEvent(new dom.window.Event('input'));
 assert.equal(dom.window.document.querySelectorAll('.search-result').length,1,'The displayed category is searchable');
  dom.window.close();
});
test('search exposes an actionable failure when the generated catalog is unavailable',()=>{
  const html=fs.readFileSync(path.join(root,'search.html'),'utf8').replace(/<script\b[^>]*>[\s\S]*?<\/script>/g,'');
  const dom=boot(html,'/search.html', ['search-ui.js'], w=>{w.__SDB_SEARCH_DATA__=null;});
  const d=dom.window.document;
  assert.match(d.querySelector('#result-count').textContent,/could not load/i);
  assert.equal(d.querySelector('#search-error').hidden,false);
  assert.equal(d.querySelector('#search-error a').getAttribute('href'),'INDEX.html');
  dom.window.close();
});

test('resume rejects corrupt, stale and queried records',()=>{
 const dom=boot('',chapter,[]),w=dom.window;
 for(const value of ['bad json',JSON.stringify({version:2}),JSON.stringify({version:1,path:'/removed.html'})]){
  const storage={getItem:()=>value,removeItem(){}};assert.equal(w.StudyState.createStore(storage,paths).read(),null);
 }
 const storage=w.localStorage,store=w.StudyState.createStore(storage,paths);
 const r={version:1,path:chapter,anchor:'summary',title:'Title',section:'Summary',savedAt:Date.now()};
 assert.equal(store.write({...r,path:chapter+'?q=secret'}),false);
 assert.equal(store.write({...r,savedAt:Infinity}),false);
 assert.equal(store.write({...r,anchor:'summary?token=private'}),false);
 assert.equal(w.StudyState.material({p:'x-interview-questions.html',c:'Reference',g:['concept']}),'interview');dom.window.close();
});
function resumeBoot(route,record){
 const html=article;
 const dom=new JSDOM(html,{url:'https://study.buildora.work'+route,runScripts:'outside-only',pretendToBeVisual:true});
 const w=dom.window; w.StudyPublishedPaths=paths; w.scrollTo=function(options){w.scrolledTop=options.top;}; w.HTMLElement.prototype.scrollIntoView=function(){w.scrolledTo=this.id;};
 if(record)w.localStorage.setItem('sdb-study-resume-v1',JSON.stringify(record));
 for(const file of ['study-state.js','study-resume.js'])w.eval(fs.readFileSync(path.join(__dirname,file),'utf8'));
 w.document.dispatchEvent(new w.Event('DOMContentLoaded'));return dom;
}
test('resume is explicit, a direct fragment wins, and stale anchors give a notice',()=>{
 const r={version:1,path:chapter,anchor:'summary',title:'Title',section:'Summary',savedAt:Date.now()};
 let dom=resumeBoot(chapter,r);assert.equal(dom.window.scrolledTo,undefined);dom.window.close();
 dom=resumeBoot(chapter+'?resume=1#definition',r);assert.equal(dom.window.scrolledTo,undefined);dom.window.close();
 dom=resumeBoot(chapter+'?resume=1',r);assert.equal(dom.window.scrolledTo,'summary');assert.equal(dom.window.location.hash,'#summary');dom.window.close();
 dom=resumeBoot(chapter+'?resume=1',{...r,anchor:'removed'});assert.match(dom.window.document.querySelector('[role="status"]').textContent,/chapter changed/);assert.equal(dom.window.scrolledTop,0);dom.window.close();
});
test('only deliberate chapter activity saves, and pagehide flushes the latest section',()=>{
 const dom=resumeBoot(chapter),w=dom.window,d=w.document,h=d.getElementById('summary');
 d.dispatchEvent(new w.CustomEvent('study:section',{detail:{heading:h,deliberate:false}}));
 assert.equal(w.StudyResumeStore.read(),null);
 d.dispatchEvent(new w.CustomEvent('study:section',{detail:{heading:h,deliberate:true}}));
 w.dispatchEvent(new w.Event('pagehide'));assert.equal(w.StudyResumeStore.read().anchor,'summary');dom.window.close();
 const other=resumeBoot(revision);other.window.document.dispatchEvent(new other.window.CustomEvent('study:section',{detail:{heading:other.window.document.getElementById('summary'),deliberate:true}}));
 other.window.dispatchEvent(new other.window.Event('pagehide'));assert.equal(other.window.StudyResumeStore.read(),null);other.window.close();
});


test('returning home prioritizes the saved chapter and clearing is reversible',()=>{
 const html=fs.readFileSync(path.join(root,'index.html'),'utf8').replace(/^---[\s\S]*?---/, '');
 const record={version:1,path:chapter,anchor:'summary',title:'Lexical Environment',section:'Summary',savedAt:Date.now()};
 const dom=boot(html,'/',['study-resume.js'],w=>w.localStorage.setItem('sdb-study-resume-v1',JSON.stringify(record))),d=dom.window.document;
 assert.equal(d.querySelectorAll('.study-loop li').length,4);
 const resume = d.querySelector('[data-resume-link]');
 assert.equal(new URL(resume.href).search, '?resume=1');
 assert.ok(resume.compareDocumentPosition(d.querySelector('[data-roadmap-tab]')) & dom.window.Node.DOCUMENT_POSITION_FOLLOWING);
 assert.equal(d.querySelector('.home-intro h1').textContent,'Continue your study.');
 assert.equal(d.querySelector('.resume-card').hidden,false);
 d.querySelector('[data-clear-resume]').click();assert.equal(d.querySelector('.resume-card').hidden,true);
 assert.equal(d.querySelector('.home-intro h1').textContent,'Full-stack interview prep');
 assert.equal(d.activeElement, d.querySelector('.resume-feedback button'));
 d.querySelector('.resume-feedback button').click();assert.equal(d.querySelector('.resume-card').hidden,false);
 assert.equal(d.querySelector('.home-intro h1').textContent,'Continue your study.');
 assert.equal(d.activeElement, resume);dom.window.close();
});

test('chapter details moves only the original header badges, leaving lesson badges in place',()=>{
 const html=article.replace('<p>Original prose.</p>','<p id="body-badge"><img alt="Build status" src="https://img.shields.io/badge/build-passing-green">Original prose.</p>');
 const dom=boot(html,chapter,['reading-ui.js']),d=dom.window.document;
 assert.equal(d.getElementById('body-badge').closest('.chapter-details'),null);
 assert.equal(d.getElementById('body-badge').previousElementSibling.id,'definition');dom.window.close();
});

test('Cloudflare clean chapter routes mount reader and save a canonical resume path',()=>{
 const clean=chapter.replace(/\.html$/, '');
 const dom=boot(article,clean,['reading-ui.js','read-aloud.js','study-resume.js']);
 const w=dom.window,d=w.document;
 assert.equal(d.querySelector('[aria-label="Reading width"]'),null);
 assert.ok(d.querySelector('.read-aloud'));
 d.dispatchEvent(new w.CustomEvent('study:section',{detail:{heading:d.getElementById('summary'),deliberate:true}}));
 w.dispatchEvent(new w.Event('pagehide'));
 assert.equal(w.StudyResumeStore.read().path,chapter);
 dom.window.close();
});
test('Cloudflare clean revision routes reveal answers and mount the reader',()=>{
 const dom=boot('<div class="post-content"><h1>Revision</h1><h2 id="topic">Topic</h2><p><strong>Q:</strong> Explain?</p><p><strong>A:</strong> Answer.</p></div>',revision.replace(/\.html$/, ''),['reading-ui.js','revision-ui.js','read-aloud.js']);
 assert.ok(dom.window.document.querySelector('.revision-answer'));
 assert.equal(dom.window.document.querySelector('.post-content').dataset.studyReader,'true');
 assert.ok(dom.window.document.querySelector('.read-aloud'));
 dom.window.close();
});
test('reference reader exposes metadata tokens and decorative line numbers without changing code',()=>{
 const code='const label = 1;\nconsole.log(label);\n';
 const dom=boot(article.replace('<p>Original prose.</p>','<div class="language-javascript highlighter-rouge"><div class="highlight"><pre class="highlight"><code>'+code+'</code></pre></div></div>'),chapter,['reading-ui.js']);
 const d=dom.window.document;
 assert.equal(d.querySelector('.reader-meta-section').textContent,'JavaScript');
 assert.equal(d.querySelector('.code-line-numbers').getAttribute('aria-hidden'),'true');
 assert.equal(d.querySelector('.code-line-numbers').textContent,'1\n2');
 assert.equal(d.querySelector('pre code').textContent,code);
 dom.window.close();
});
test('code panels are named keyboard scroll regions and mobile outline closes after navigation',()=>{
 const panel='<div class="language-javascript highlighter-rouge"><div class="highlight"><pre><code>const value = 1;\n</code></pre></div></div>';
 const dom=boot(article.replace('<p>Original prose.</p>',panel),chapter,['reading-ui.js']);
 const d=dom.window.document,pre=d.querySelector('pre');
 assert.equal(pre.getAttribute('tabindex'),'0');
 assert.equal(pre.getAttribute('role'),'region');
 assert.equal(pre.getAttribute('aria-label'),'JavaScript code');
 const outline=d.querySelector('.chapter-outline'); outline.open=true;
 outline.querySelector('a').click();
 assert.equal(outline.open,false);
 assert.equal(d.activeElement.id,'definition');
 dom.window.close();
});
test('desktop outline stays open when its heading is clicked',()=>{
 const dom=boot(article,chapter,['reading-ui.js'],w=>{w.matchMedia=()=>({matches:true,addEventListener(){}});});
 const outline=dom.window.document.querySelector('.chapter-outline');
 assert.equal(outline.open,true);outline.querySelector('summary').click();assert.equal(outline.open,true);
 dom.window.close();
});
test('copy reports a live confirmation while preserving code text and focus',async()=>{
  const dom=boot('<div class="language-javascript highlighter-rouge"><pre><code>const count = 1;\n</code></pre></div>',chapter,['reader-shell.js']);
  const w=dom.window,d=w.document;let copied;
  w.navigator.clipboard={writeText:async text=>{copied=text;}};
  const button=d.querySelector('.copy-code-btn');button.focus();button.click();
 await Promise.resolve();
 assert.equal(copied,'const count = 1;\n');
 assert.equal(d.activeElement,button);
 assert.equal(d.querySelector('[role="status"]').textContent,'Code copied to clipboard.');
 assert.equal(button.getAttribute('aria-label'),'Code copied');
 dom.window.close();
});
test('theme button DOM order follows the desktop and phone header layouts',()=>{
 const html='<header class="site-header"><div class="wrapper"><a class="site-title" href="/">Developer Bible</a><nav class="site-nav">Library</nav><form class="header-search"><input name="q"></form></div></header>';
 for(const mobile of [false,true]){
  const dom=boot(html,chapter,['theme.js'],w=>{w.matchMedia=query=>({matches:query==='(max-width: 700px)' && mobile,addEventListener(){}});});
  const wrapper=dom.window.document.querySelector('.wrapper');
  assert.equal(wrapper.children[mobile?1:3].className,'theme-toggle-btn');
  dom.window.close();
 }
});
test('section headings keep their spoken name and a separately named permalink',()=>{
  const dom=boot('<div class="post-content"><h2 id="foundations">Testing Foundations</h2></div>',chapter,['reader-shell.js']);
  const h=dom.window.document.querySelector('h2');
 assert.equal(h.getAttribute('aria-label'),'Testing Foundations');
 assert.equal(h.querySelector('a').getAttribute('aria-label'),'Permalink to Testing Foundations');
 assert.equal(h.querySelector('a').getAttribute('href'),'#foundations');
 dom.window.close();
});
test('copy failures give recovery guidance and feedback is excluded from narration',async()=>{
  for(const unavailable of [false,true]){
   const dom=boot('<div class="post-content"><h1>Lesson</h1><p>Authored explanation.</p><div class="highlighter-rouge"><pre><code>const value = 1;</code></pre></div></div>',chapter,['reader-shell.js','read-aloud.js']);
   const w=dom.window,d=w.document;
   if(!unavailable)w.navigator.clipboard={writeText:async()=>{throw Error('denied');}};
   d.querySelector('.copy-code-btn').click();await new Promise(resolve=>setImmediate(resolve));
  assert.match(d.querySelector('.copy-feedback').textContent,/Select the code and copy it manually/);
  const spoken=w.SDBReadAloud.extractChapter(d.querySelector('.post-content')).map(group=>group.text).join(' ');
  assert.ok(spoken.includes('Authored explanation.'));
  assert.ok(!spoken.includes('copy it manually'));
  dom.window.close();
 }
});
test('the last outline section is current at the document bottom even below the header threshold',()=>{
 const html=article.replace('</div></main>','<h2 id="references">References</h2><p>Source links.</p></div></main>');
 const dom=boot(html,chapter,['reading-ui.js'],w=>{
  w.innerHeight=1000;w.scrollY=2000;
  Object.defineProperty(w.document.documentElement,'scrollHeight',{value:3000});
  w.document.querySelectorAll('h2').forEach(h=>{h.getBoundingClientRect=()=>({top:h.id==='references'?250:100});});
 });
 assert.equal(dom.window.document.querySelector('.chapter-outline a[aria-current]').hash,'#references');
 dom.window.close();
});
test('narration skips decorative language captions while retaining authored prose',()=>{
 const html=article.replace('<p>Original prose.</p>','<p>Original prose.</p><div class="language-javascript highlighter-rouge"><pre><code>const count = 1;</code></pre></div>');
 const dom=boot(html,chapter,['reading-ui.js','read-aloud.js']);
 const spoken=dom.window.SDBReadAloud.extractChapter(dom.window.document.querySelector('.post-content')).map(group=>group.text).join(' ');
 assert.ok(spoken.includes('Original prose.'));assert.ok(!spoken.includes('JavaScript'));
 dom.window.close();
});
test('plain-text diagram blocks keep accessible scroll regions without captions or line numbers',()=>{
 const diagram='source -> Ignition -> Maglev\n';
 const html=article.replace('<p>Original prose.</p>','<div class="language-text highlighter-rouge"><div class="highlight"><pre class="highlight"><code>'+diagram+'</code></pre></div></div>');
 const dom=boot(html,chapter,['reading-ui.js']);
 const d=dom.window.document,block=d.querySelector('.language-text'),pre=block.querySelector('pre');
 assert.equal(block.querySelector('.code-caption'),null);
 assert.equal(block.querySelector('.code-line-numbers'),null);
 assert.equal(block.classList.contains('has-line-numbers'),false);
 assert.equal(pre.getAttribute('tabindex'),'0');
 assert.equal(pre.getAttribute('role'),'region');
 assert.equal(pre.getAttribute('aria-label'),'Diagram or plain text');
 assert.equal(pre.querySelector('code').textContent,diagram);
 dom.window.close();
});
test('search highlighting marks matches safely without parsing HTML in titles',()=>{
 const html=fs.readFileSync(path.join(root,'search.html'),'utf8').replace(/<script\b[^>]*>[\s\S]*?<\/script>/g,'');
 const rows=[{p:chapter.slice(1),t:'Generics <T> <img onerror=1>',s:'TypeScript',c:'Core',g:['concept'],m:8}];
 const dom=boot(html,'/search.html?q=generics',['search-ui.js'],w=>{w.__SDB_SEARCH_DATA__=rows;w.StudyPublishedPaths=rows.map(r=>'/'+r.p);});
 const d=dom.window.document,title=d.querySelector('.result-title');
 assert.equal(title.querySelector('img'),null);
 assert.equal(title.querySelector('mark').textContent,'Generics');
 assert.ok(title.textContent.includes('<T> <img onerror=1>'));
 dom.window.close();
});
test('reading progress bar activates when the document scrolls',()=>{
 const dom=boot(article,chapter,['reader-shell.js'],w=>{
  Object.defineProperty(w,'scrollY',{value:0,writable:true,configurable:true});
  Object.defineProperty(w.document.documentElement,'scrollHeight',{value:2000,configurable:true});
  Object.defineProperty(w.document.documentElement,'clientHeight',{value:800,configurable:true});
 });
 const w=dom.window,d=w.document,bar=d.querySelector('.reading-progress-bar');
 assert.ok(bar);
 assert.equal(bar.classList.contains('is-active'),false);
 w.scrollY=300;
 w.dispatchEvent(new w.Event('scroll'));
 assert.equal(bar.classList.contains('is-active'),true);
 assert.equal(bar.style.width,'25%');
 dom.window.close();
});
test('both study tracks offer working links before the tab switcher mounts', () => {
 const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
 const dom = new JSDOM(html);
 const d = dom.window.document;
 assert.equal(d.querySelector('[role="tablist"]').hidden, true);
 for (const href of ['dedicated-roadmap.html', 'INDEX.html']) {
  const link = d.querySelector('[data-roadmap-panel] .hero-actions a[href="' + href + '"]');
  assert.ok(link, href);
  assert.equal(link.closest('[hidden]'), null);
 }
 dom.window.close();
});
test('homepage roadmap mode switcher toggles between dedicated and full views and persists choice',()=>{
 const html=fs.readFileSync(path.join(root,'index.html'),'utf8').replace(/^---[\s\S]*?---/, '');
 const dom=boot(html,'/',['roadmap-mode.js']),w=dom.window,d=w.document;
 const dedTab=d.querySelector('[data-roadmap-tab="dedicated"]'),fullTab=d.querySelector('[data-roadmap-tab="full"]');
 const dedPanel=d.querySelector('[data-roadmap-panel="dedicated"]'),fullPanel=d.querySelector('[data-roadmap-panel="full"]');
 assert.equal(d.querySelector('[role="tablist"]').hidden,false);
 assert.equal(dedTab.getAttribute('aria-selected'),'true');
 assert.equal(dedPanel.hidden,false);
 assert.equal(fullPanel.hidden,true);
 fullTab.click();
 assert.equal(fullTab.getAttribute('aria-selected'),'true');
 assert.equal(dedPanel.hidden,true);
 assert.equal(fullPanel.hidden,false);
 assert.equal(w.localStorage.getItem('sdb-roadmap-mode-v1'),'full');
 fullTab.dispatchEvent(new w.KeyboardEvent('keydown',{key:'ArrowLeft',bubbles:true}));
 assert.equal(d.activeElement,dedTab);
 assert.equal(dedPanel.hidden,false);
 dom.window.close();
 const reloaded=boot(html,'/?mode=dedicated',['roadmap-mode.js'],win=>win.localStorage.setItem('sdb-roadmap-mode-v1','full'));
 assert.equal(reloaded.window.document.querySelector('[data-roadmap-panel="dedicated"]').hidden,false);
 reloaded.window.close();
});
test('dedicated roadmap checklist persists progress and resets cleanly',()=>{
 const html=fs.readFileSync(path.join(root,'dedicated-roadmap.html'),'utf8').replace(/^---[\s\S]*?---/, '');
 const dom=boot('<div class="post-content">'+html+'</div>','/dedicated-roadmap.html',['roadmap-mode.js']);
 const w=dom.window,d=w.document,boxes=d.querySelectorAll('input[type="checkbox"][data-track-id]');
 assert.ok(boxes.length>=100,'expected full dedicated roadmap chapters, prompts, DSA problems, and capstone items');
 boxes[0].checked=true;boxes[0].dispatchEvent(new w.Event('change',{bubbles:true}));
 const saved=JSON.parse(w.localStorage.getItem('sdb-dedicated-progress-v1'));
 assert.equal(saved[boxes[0].getAttribute('data-track-id')],true);
 assert.match(d.querySelector('[data-dedicated-count]').textContent,/^1 \/ /);
 w.confirm=()=>false;
 d.querySelector('[data-dedicated-reset]').click();
 assert.equal(boxes[0].checked,true,'cancelling keeps every mark');
 w.confirm=()=>true;
 d.querySelector('[data-dedicated-reset]').click();
 assert.equal(boxes[0].checked,false);
 assert.deepEqual(JSON.parse(w.localStorage.getItem('sdb-dedicated-progress-v1')),{});
 const mockBtns=d.querySelectorAll('[data-mock-topic]');
 assert.ok(mockBtns.length>=6,'expected mock interview topic triggers');
 assert.match(w.StudyMockInterview.buildPrompt('Event Loop','/test'),/\[MOCK-INTERVIEW\] Topic: Event Loop/);
 assert.match(w.StudyMockInterview.buildPrompt('Event Loop','/test'),/at most three questions including follow-ups/);
 dom.window.close();
});

test('roadmap resources open safely in new tabs while week, day and exercise jumps stay in place',()=>{
 const html=fs.readFileSync(path.join(root,'dedicated-roadmap.html'),'utf8');
 // Resolve the shared attributes even in the static, JavaScript-free template.
 const attrs=html.match(/{% assign resource_attrs = '([^']+)' %}/)[1];
 const dom=new JSDOM(html.replaceAll('{{ resource_attrs }}',attrs));
 const d=dom.window.document;
 assert.match(d.getElementById('roadmap-new-tab').textContent,/new tab/);
 const links=d.querySelectorAll('[data-dedicated-roadmap] a[href]');
 assert.ok(links.length>100);
 for(const link of links){
  const href=link.getAttribute('href');
  if(href.startsWith('#')){
   assert.equal(link.target,'',href);
  }else{
   assert.equal(link.target,'_blank',href);
   assert.ok(link.relList.contains('noopener') && link.relList.contains('noreferrer'),href);
   assert.equal(link.getAttribute('aria-describedby'),'roadmap-new-tab',href);
  }
 }
 dom.window.close();
});

test('the six senior mocks use the selected case, keep the answer hidden and preserve topic drills',async()=>{
 const cases=require('../_data/roadmap_interviews.json');
 const weeks=require('../_data/six_week_roadmap.json').weeks;
 assert.deepEqual(cases.map(c=>c.week),weeks.map(w=>w.number));
 assert.equal(new Set(cases.map(c=>c.question)).size,weeks.length);
 const template=fs.readFileSync(path.join(root,'dedicated-roadmap.html'),'utf8');
 const panel=new JSDOM(template).window.document.querySelector('[id^="mock-week-"]').outerHTML;
 const html=cases.map(c=>{
  for(const field of ['focus','question','followUp','evidence','label'])assert.ok(c[field].trim());
  assert.ok(fs.existsSync(path.join(root,c.reading.replace(/\.html$/,'.md'))),c.reading);
  return panel.replaceAll('{{ week.number }}',c.week).replace(/{{ interview\.(\w+)(?: \| escape)? }}/g,(_,key)=>c[key]);
 }).join('');
 let copied;
 const dom=boot(html,'/dedicated-roadmap',['roadmap-mode.js'],w=>{
  Object.defineProperty(w.navigator,'clipboard',{value:{writeText:async text=>{copied=text;}}});
 });
 const d=dom.window.document;
 for(const c of cases){
  const week=d.getElementById('mock-week-'+c.week);
  assert.equal(week.querySelector('.roadmap-details').open,false);
  week.querySelector('[data-senior-mock]').click();
  await Promise.resolve();
  assert.ok(copied.includes(c.question));
  assert.ok(!copied.includes(c.evidence));
  assert.match(copied,/Senior full-stack engineer/);
  assert.match(copied,/at most three questions including follow-ups/);
  assert.match(copied,/quick, ask just one/);
  assert.match(copied,/one question at a time/);
  assert.ok(week.querySelector('[data-mock-status]').textContent.includes(c.focus));
 }
 d.querySelector('.mock-btn-grid button').click();
 assert.ok(!copied.includes(cases[0].question));
 assert.match(copied,/JavaScript Event Loop/);
 dom.window.close();
});

test('each roadmap week offers five workdays and a review with real reading and exercise targets',()=>{
 const plan=require('../_data/roadmap_sessions.json');
 const roadmap=require('../_data/six_week_roadmap.json');
 assert.equal(roadmap.startDate,'2027-01-01');
 assert.equal(roadmap.weeks.length,6);
 const sessions=plan.flatMap(w=>w.sessions);
 assert.equal(sessions.length,36);
 const start=new Date(roadmap.startDate+'T00:00:00Z');
 let offset=0;
 for(const [i,session] of sessions.entries()){
  while(new Date(start.getTime()+offset*86400000).getUTCDay()===0)offset++;
  const date=new Date(start.getTime()+offset++*86400000);
  assert.equal(session.number,i+1);
  assert.equal(session.date,date.toISOString().slice(0,10));
  assert.equal(session.kind,i%6===5?'review':'build');
  assert.ok(session.title && session.steps.length>=2);
  for(const field of ['focus','risk','evidence','change','defend','inspect'])assert.ok(session.lab[field],field);
  assert.ok(session.checks.length && session.checks.every(c=>c.pass && c.command.startsWith('npm run ')));
 }
 const html=fs.readFileSync(path.join(root,'dedicated-roadmap.html'),'utf8');
 assert.deepEqual(sessions[35].checks.map(c=>c.command),['npm run incident']);
 assert.ok(html.includes('session.lab.reference | default: plan.reference'));
 assert.ok(html.includes('session.lab.inspect | escape'));
 assert.ok(html.includes('<code>npm run release</code>'));
 assert.ok(roadmap.launch && roadmap.launch.steps.length>=4,'launch loop brief is present');
 assert.ok(html.includes('id="launch-loop"') && html.includes('Build Friday, Saturday and Monday through Wednesday'));
 assert.ok(html.includes('id="launch-week-{{ launch_week }}"') && html.includes('data-track-id="launch-{{ launch_week }}-{{ forloop.index }}"'),'launch panel and checklist render from data');
 assert.ok(html.includes('data-session-number="{{ session.number }}"'));
 assert.ok(html.includes('npm run note -- s{{ session.number }}') && html.includes('npm run reference -- s{{ session.number }}'));
 const product=fs.readFileSync(path.join(root,'slotledger-product.html'),'utf8');
 assert.ok(product.includes('dedicated-roadmap.html#launch-week-{{ week.number }}') && product.includes('week.launch.goal'));
 const ids=Array.from(html.matchAll(/data-track-id="([^"]+)"/g),m=>m[1]);
 assert.equal(new Set(ids).size,ids.length);
 const exercises=new JSDOM(html).window.document.querySelectorAll('li[id^="dsa-"]');
 assert.equal(exercises.length,60);
 for(const exercise of exercises){
  assert.equal(exercise.querySelector('input').dataset.trackId,exercise.id);
  assert.ok(exercise.querySelector('.roadmap-exercise').textContent.trim(),exercise.id);
 }
 assert.equal(plan.length,roadmap.weeks.length);
 for(const [index,week] of plan.entries()){
  assert.equal(week.sessions.length,6);
  for(const field of ['scenario','trace','decision','gate','artifact','reading','reference'])assert.ok(week[field],field);
  assert.ok(roadmap.weeks[index].launch && roadmap.weeks[index].launch.goal.trim() && roadmap.weeks[index].launch.signal.trim() && roadmap.weeks[index].launch.share.trim(),'week '+(index+1)+' has a real-user launch goal, signal and share step');
  assert.equal(roadmap.weeks[index].launch.checks.length,2);
  for(const session of week.sessions){
   if(session.kind==="review")continue;
   const reading=roadmap.weeks[index].readingList[(session.number-1)%6];
   assert.equal(session.chapter,reading.chapter);
   assert.equal(session.problem,reading.problem);
   assert.ok(ids.includes(session.chapter),session.chapter);
   if(index<5){
    assert.ok(ids.includes(session.problem),session.problem);
    assert.ok(html.includes('<li id="'+session.problem+'"><label>'),session.problem);
   }
  }
 }
});

test('the roadmap shows one isolated senior mastery check for each learning week',()=>{
 const plan=require('../_data/roadmap_sessions.json');
 const html=fs.readFileSync(path.join(root,'dedicated-roadmap.html'),'utf8');
 assert.equal(plan.length,6);
 assert.deepEqual(
  plan.map(week=>week.senior.command),
  [1,2,3,4,5,6].map(week=>'npm run test:senior -- week-'+week)
 );
 for(const [index,week] of plan.entries()){
  const senior=week.senior;
  assert.ok(senior,'week '+(index+1)+' has senior metadata');
  for(const field of ['title','proves','command','suite'])assert.ok(senior[field].trim(),'week '+(index+1)+' senior.'+field);
  assert.ok(senior.suite.startsWith('tests/senior/week-'+(index+1)+'/'),senior.suite);
  assert.ok(senior.suite.endsWith('.test.ts'),senior.suite);
 }
 assert.ok(html.includes('id="weekly-senior-checks"'),'weekly senior overview is present');
 assert.ok(html.includes('href="#weekly-senior-checks"'),'weekly senior overview is linked');
 assert.ok(html.includes('plan.senior.title | escape') && html.includes('plan.senior.proves | escape') && html.includes('plan.senior.command | escape'),'weekly senior metadata renders');
 assert.ok(html.includes('data-week-senior="{{ week.number }}"'),'each week has a senior check block');
 assert.ok(html.toLowerCase().includes('each suite uses only that week’s routes and tables'),'isolation is explained');
 assert.ok(html.includes('all six weekly senior suites'));
 assert.ok(!html.includes('all five senior suites'));
});

const weekFixture=`<div data-dedicated-roadmap data-roadmap-start="2026-12-11">
 <p data-storage-warning hidden></p><span data-dedicated-count></span>
 <a data-week-link="1" href="#week-1"><span data-current-label hidden></span></a>
 <a data-week-link="2" href="#week-2"><span data-current-label hidden></span></a>
 <section data-week="1" id="week-1">
  <time datetime="2026-12-17">Thu 17</time>
  <details class="roadmap-panel" id="lab"><summary>Lab</summary>
   <details id="exercise"><summary>Exercise</summary></details>
  </details>
 </section>
 <section data-week="2" id="week-2">
  <a data-today-link hidden></a><span data-week-count></span>
  <details class="roadmap-session" id="day-2026-12-18" open>
   <summary><time datetime="2026-12-18">Fri 18</time><span class="roadmap-done" hidden>Done</span></summary>
   <input type="checkbox" data-session-id="session-2-1">
  </details>
  <details class="roadmap-session" id="day-2026-12-19"><summary>Review</summary>
   <input type="checkbox" data-session-id="session-2-review">
   <a data-chapter="ch-react"></a><a data-problem="dsa-11" href="#dsa-11"></a>
  </details>
  <ul><li><input type="checkbox" data-track-id="ch-react"><a href="/react.html" target="_blank" rel="noopener noreferrer" aria-describedby="roadmap-new-tab">React</a></li>
   <li id="dsa-11"><label><input type="checkbox" data-track-id="dsa-11">Binary search</label><p>Find a number</p></li></ul>
 </section></div>`;

function bootWeeks(hash,instant,setup){
 return boot(weekFixture,'/dedicated-roadmap'+hash,['roadmap-mode.js'],w=>{
  w.Date=class extends Date {constructor(){super(instant);}};
  if(setup)setup(w);
 });
}
test('India midnight marks today while nested links and history respect the next session',()=>{
 const before=bootWeeks('','2026-12-17T18:29:59Z');
 assert.equal(before.window.document.querySelector('[data-week]:not([hidden])').id,'week-2','the first week has no pending sessions');
 before.window.close();
 const dom=bootWeeks('#exercise','2026-12-17T18:30:00Z');
 const w=dom.window,d=w.document;
 assert.equal(d.querySelector('[aria-current="date"]').textContent,'Today');
 assert.equal(d.querySelector('[data-today-link]').hash,'#day-2026-12-18');
 assert.equal(d.querySelector('[aria-current="location"]').hash,'#week-1');
 assert.ok(d.querySelector('#lab').open && d.querySelector('#exercise').open);
 d.querySelector('#exercise').open=false;
 const again=d.createElement('a');
 again.href='#exercise';
 d.querySelector('#lab').append(again);
 again.click();
 assert.ok(d.querySelector('#exercise').open);
 w.history.replaceState(null,'','/dedicated-roadmap');
 w.dispatchEvent(new w.Event('hashchange'));
 assert.equal(d.querySelector('[data-week]:not([hidden])').id,'week-2');
 assert.equal(d.querySelector('[aria-current="location"]').hash,'#week-2');
 dom.window.close();
});
test('resume opens the first unfinished session without counting extra practice',()=>{
 const key='sdb-dedicated-progress-v1';
 const dom=bootWeeks('','2026-12-18T05:00:00Z',w=>{
  w.localStorage.setItem(key,JSON.stringify({'ch-react':true,'session-2-1':true}));
 });
 const w=dom.window,d=w.document;
 assert.ok(d.querySelector('#day-2026-12-19').open);
 assert.equal(d.querySelector('#day-2026-12-18').open,false);
 assert.equal(d.querySelector('.roadmap-done').hidden,false);
 assert.equal(d.querySelector('[data-chapter]').pathname,'/react.html');
 assert.equal(d.querySelector('[data-chapter]').target,'_blank');
 assert.equal(d.querySelector('[data-chapter]').rel,'noopener noreferrer');
 assert.equal(d.querySelector('[data-chapter]').getAttribute('aria-describedby'),'roadmap-new-tab');
 assert.equal(d.querySelector('[data-problem]').target,'');
 assert.equal(d.querySelector('[data-problem]').hash,'#dsa-11');
 assert.equal(d.querySelector('[data-problem]').textContent,'Binary search');
 assert.equal(d.querySelector('[data-week-count]').textContent,'1 of 2 sessions complete');
 d.querySelector('[data-session-id="session-2-review"]').click();
 assert.equal(d.querySelector('[data-week-count]').textContent,'2 of 2 sessions complete');
 assert.equal(d.querySelector('[data-dedicated-count]').textContent,'1 / 2 completed');
 assert.deepEqual(JSON.parse(w.localStorage.getItem(key)),{'ch-react':true,'session-2-1':true,'session-2-review':true});
 dom.window.close();
});
test('the plan stays usable outside its dates and without browser storage',()=>{
 for(const date of ['2026-10-01','2027-02-01']){
  const dom=bootWeeks('',date,w=>Object.defineProperty(w,'localStorage',{get(){throw new Error('denied');}}));
  const d=dom.window.document;
  assert.equal(d.querySelector('[data-week]:not([hidden])').id,'week-2','first unfinished session even outside calendar');
  assert.equal(d.querySelector('[data-current-label]:not([hidden])'),null);
  assert.equal(d.querySelector('[data-storage-warning]').hidden,false);
  d.querySelector('[data-session-id]').click();
  assert.equal(d.querySelector('[data-week-count]').textContent,'1 of 2 sessions complete');
  dom.window.close();
 }
});

test('SlotLedger demo keeps an unverified payment pending and confirms one booking on receipt', () => {
 const html=fs.readFileSync(path.join(root,'slotledger-product.html'),'utf8');
 const dom=boot(html,'/slotledger-product.html',['slotledger-demo.js']);
 const d=dom.window.document;
 d.querySelector('input[name="demo-slot"]').click();
 d.querySelector('[data-slotledger-hold]').click();
 d.querySelector('[data-payment-event="pending"]').click();
 assert.equal(d.querySelector('[data-booking-state]').textContent,'Awaiting payment verification');
 assert.equal(d.querySelector('[data-studio-status]').textContent,'Pending');
 const verified=d.querySelector('[data-payment-event="verified"]');
 verified.click();
 verified.click();
 assert.equal(d.querySelector('[data-booking-state]').textContent,'Booking confirmed');
 assert.equal(d.querySelector('[data-studio-status]').textContent,'Confirmed');
 assert.equal(d.querySelectorAll('[data-demo-booking]').length,1);
 dom.window.close();
});

test('SlotLedger demo routes a late payment to review and keeps the appointment unconfirmed', () => {
 const html=fs.readFileSync(path.join(root,'slotledger-product.html'),'utf8');
 const dom=boot(html,'/slotledger-product.html',['slotledger-demo.js']);
 const d=dom.window.document;
 d.querySelector('input[name="demo-slot"]').click();
 d.querySelector('[data-slotledger-hold]').click();
 d.querySelector('[data-payment-event="expired"]').click();
 assert.equal(d.querySelector('[data-booking-state]').textContent,'Time released');
 assert.equal(d.querySelector('[data-payment-event="verified"]').disabled,true);
 d.querySelector('[data-payment-event="late"]').click();
 assert.equal(d.querySelector('[data-booking-state]').textContent,'Payment needs review');
 assert.equal(d.querySelector('[data-studio-status]').textContent,'Review payment');
 d.querySelector('[data-slotledger-reset]').click();
 assert.equal(d.querySelector('[data-booking-state]').textContent,'Choose a time');
 assert.equal(d.querySelector('[data-demo-booking]').hidden,true);
 dom.window.close();
});

const dailyFlowFixture=`<div data-dedicated-roadmap data-roadmap-start="2026-12-11">
 <div data-overall-bar>
  <strong data-overall-count></strong>
  <div data-overall-progress aria-valuenow="0"><span data-overall-fill></span></div>
  <button type="button" data-jump-next hidden>Continue next session</button>
  <button type="button" data-view-toggle aria-pressed="false" hidden>Show all 6 weeks</button>
 </div>
 <nav>
  <a data-week-link="1" href="#week-1"><span data-current-label hidden></span><span data-week-pill></span><span data-week-fill></span></a>
  <a data-week-link="2" href="#week-2"><span data-current-label hidden></span><span data-week-pill></span><span data-week-fill></span></a>
 </nav>
 <section data-week="1" id="week-1">
  <span data-week-count></span>
  <div data-week-spotlight hidden><span data-spotlight-kicker></span><strong data-spotlight-title></strong><a data-spotlight-open href="#week-1">Open</a></div>
  <details class="roadmap-session" id="day-2026-12-11" open>
   <summary><time datetime="2026-12-11">Fri 11</time><span class="roadmap-session-title">Run first test</span><span class="roadmap-done" hidden>Done</span></summary>
   <div><input type="checkbox" data-session-id="session-1-1"><button type="button" data-complete-next hidden>Complete & next</button></div>
  </details>
  <details class="roadmap-session" id="day-2026-12-12">
   <summary><time datetime="2026-12-12">Sat 12</time><span class="roadmap-session-title">Review week 1</span><span class="roadmap-done" hidden>Done</span></summary>
   <div><input type="checkbox" data-session-id="session-1-review"><button type="button" data-complete-next hidden>Complete & next</button></div>
  </details>
  <button type="button" data-toggle-bank aria-expanded="false" hidden>Expand all</button>
  <div class="roadmap-bank">
   <details class="roadmap-panel" id="read-week-1"><summary>Chapters</summary></details>
   <details class="roadmap-panel" id="slotledger-week-1"><summary>Lab</summary></details>
  </div>
 </section>
 <section data-week="2" id="week-2">
  <span data-week-count></span>
  <div data-week-spotlight hidden><span data-spotlight-kicker></span><strong data-spotlight-title></strong><a data-spotlight-open href="#week-2">Open</a></div>
  <details class="roadmap-session" id="day-2026-12-18">
   <summary><time datetime="2026-12-18">Fri 18</time><span class="roadmap-session-title">Build slot picker</span><span class="roadmap-done" hidden>Done</span></summary>
   <div><input type="checkbox" data-session-id="session-2-1"><button type="button" data-complete-next hidden>Complete & next</button></div>
  </details>
 </section>
</div>`;

test('daily roadmap controls update overall progress, complete-and-next flow, view toggle, and bank drawers',()=>{
 const dom=boot(dailyFlowFixture,'/dedicated-roadmap',['roadmap-mode.js'],w=>{
  w.Date=class extends Date {constructor(){super('2026-12-11T05:00:00Z');}};
 });
 const w=dom.window,d=w.document;
 assert.equal(d.querySelector('[data-overall-count]').textContent,'0 of 3 sessions');
 assert.equal(d.querySelector('[data-week-link="1"] [data-week-pill]').textContent,'0/2');
 const spotlight=d.querySelector('#week-1 [data-week-spotlight]');
 assert.equal(spotlight.hidden,false);
 assert.equal(spotlight.querySelector('[data-spotlight-kicker]').textContent,'Today');
 assert.equal(spotlight.querySelector('[data-spotlight-title]').textContent,'Run first test');

 // Complete & next checks session 1, closes it, opens session 2, and updates progress + spotlight
 d.querySelector('#day-2026-12-11 [data-complete-next]').click();
 assert.equal(d.querySelector('[data-session-id="session-1-1"]').checked,true);
 assert.equal(d.querySelector('#day-2026-12-11').open,false);
 assert.equal(d.querySelector('#day-2026-12-12').open,true);
 assert.equal(d.querySelector('[data-overall-count]').textContent,'1 of 3 sessions');
 assert.equal(d.querySelector('[data-week-link="1"] [data-week-pill]').textContent,'1/2');
 assert.equal(spotlight.querySelector('[data-spotlight-title]').textContent,'Review week 1');

 // Completing last session in Week 1 points spotlight to Week 2 and marks pill complete
 d.querySelector('#day-2026-12-12 [data-complete-next]').click();
 assert.equal(d.querySelector('[data-overall-count]').textContent,'2 of 3 sessions');
 assert.equal(d.querySelector('[data-week-link="1"] [data-week-pill]').classList.contains('is-complete'),true);
 assert.equal(spotlight.classList.contains('is-complete'),true);
 assert.equal(spotlight.querySelector('[data-spotlight-open]').hash,'#week-2');

 assert.equal(w.location.hash,'#day-2026-12-18');
 // Top jump-next jumps cleanly to Week 2's first unfinished session
 d.querySelector('[data-jump-next]').click();
 assert.equal(d.querySelector('#week-2').hidden,false);
 assert.equal(d.querySelector('#week-1').hidden,true);
 assert.equal(d.querySelector('#day-2026-12-18').open,true);

 // Show all 6 weeks / Focus one week toggle works
 const viewToggle=d.querySelector('[data-view-toggle]');
 assert.equal(viewToggle.hidden,false);
 viewToggle.click();
 assert.equal(d.querySelector('#week-1').hidden,false);
 assert.equal(d.querySelector('#week-2').hidden,false);
 assert.equal(viewToggle.getAttribute('aria-pressed'),'true');
 viewToggle.click();
 assert.equal(d.querySelector('#week-1').hidden,true);

 // Expand all / Collapse all week materials toggle works
 const bankBtn=d.querySelector('#week-1 [data-toggle-bank]');
 assert.equal(bankBtn.hidden,false);
 bankBtn.click();
 assert.equal(d.querySelector('#read-week-1').open,true);
 assert.equal(d.querySelector('#slotledger-week-1').open,true);
 bankBtn.click();
 assert.equal(d.querySelector('#read-week-1').open,false);
 dom.window.close();
});

test('global navigation includes 6-Week Plan in both header include and search page',()=>{
 const headerHtml=fs.readFileSync(path.join(root,'_includes/header.html'),'utf8');
 const searchHtml=fs.readFileSync(path.join(root,'search.html'),'utf8');
 for(const docHtml of [headerHtml,searchHtml]){
  const d=new JSDOM(docHtml).window.document;
  const links=[...d.querySelectorAll('.site-nav .page-link')].map(a=>({
   text:a.textContent.trim(),
   href:a.getAttribute('href')
  }));
  assert.ok(links.some(l=>l.text==='6-Week Plan'&&l.href.includes('dedicated-roadmap.html')),'6-Week Plan link present');
  assert.ok(links.some(l=>l.text==='Library'&&l.href.includes('INDEX.html')),'Library link present');
  assert.ok(links.some(l=>l.text==='Roadmap'&&l.href.includes('ROADMAP.html')),'Roadmap link present');
 }
});

test('dark-mode tokens cover SlotLedger demo and mock interview hover contrast',()=>{
 const slCss=fs.readFileSync(path.join(root,'assets/slotledger-product.css'),'utf8');
 const readingCss=fs.readFileSync(path.join(root,'assets/reading-ui.css'),'utf8');
 assert.ok(slCss.includes('html[data-theme="dark"] .slotledger-demo'),'explicit dark theme selector present');
 assert.ok(slCss.includes('@media (prefers-color-scheme: dark)'),'system dark scheme media query present');
 assert.equal(/background:\s*(?:#fff\b|white\b|#e1f5ee|#edf1f4|#fff2dc)/i.test(slCss),false,'no hardcoded light backgrounds remain');
 assert.match(readingCss,/\.mock-interview-btn:hover\s*\{[^}]*color:\s*var\(--theme-action-text\)/s);
 const dom=boot(article+'<div class="reader-meta"></div>',chapter,['reading-ui.js','roadmap-mode.js']);
 const chip=dom.window.document.querySelector('[data-mock-trigger="chapter"]');
 assert.ok(chip,'chapter mock interview trigger mounted');
 assert.equal(chip.textContent,'Mock interview');
 dom.window.close();
});

test('desktop chapter outline keeps out-of-view active links visible without touching page scroll',()=>{
 const html=article.replace('</div></main>','<h2 id="references">References</h2><p>Source links.</p></div></main>');
 let scrolledTop=false;
 const dom=boot(html,chapter,['reading-ui.js'],w=>{
  w.matchMedia=()=>({matches:true,addEventListener(){}});
  w.requestAnimationFrame=fn=>{fn();return 1;};
  w.scrollTo=()=>{scrolledTop=true;};
 });
 const w=dom.window,d=w.document,outline=d.querySelector('.chapter-outline');
 const links=outline.querySelectorAll('a'),firstLink=links[0],lastLink=links[links.length-1];
 Object.defineProperties(outline,{
  scrollHeight:{value:900,configurable:true},
  clientHeight:{value:300,configurable:true}
 });
 Object.defineProperties(firstLink,{offsetTop:{value:80,configurable:true},offsetHeight:{value:34,configurable:true}});
 Object.defineProperties(lastLink,{offsetTop:{value:720,configurable:true},offsetHeight:{value:34,configurable:true}});
 w.innerHeight=1000;
 Object.defineProperty(d.documentElement,'scrollHeight',{value:3000,configurable:true});
 Object.defineProperty(w,'scrollY',{value:2000,writable:true,configurable:true});
 d.querySelectorAll('h2').forEach(h=>{h.getBoundingClientRect=()=>({top:h.id==='references'?100:-400});});
 w.dispatchEvent(new w.Event('scroll'));
 assert.equal(lastLink.getAttribute('aria-current'),'location');
 assert.equal(outline.scrollTop,486);
 w.scrollY=0;
 d.querySelectorAll('h2').forEach(h=>{h.getBoundingClientRect=()=>({top:h.id==='definition'?100:600});});
 w.dispatchEvent(new w.Event('scroll'));
 assert.equal(firstLink.getAttribute('aria-current'),'location');
 assert.equal(outline.scrollTop,48);
 assert.equal(scrolledTop,false);
 dom.window.close();
});

test('homepage progress highlights active IST week, counts completed sessions, and tolerates denied storage',()=>{
 const homeHtml=`<section class="home-tracks" data-roadmap-switcher>
  <div role="tablist" hidden>
   <button type="button" id="tab-dedicated" role="tab" aria-controls="panel-dedicated" data-roadmap-tab="dedicated">Six-week plan</button>
   <button type="button" id="tab-full" role="tab" aria-controls="panel-full" data-roadmap-tab="full">Reference library</button>
  </div>
  <section id="panel-dedicated" data-roadmap-panel="dedicated" data-roadmap-start="2026-12-11">
   <div class="home-progress" data-home-progress hidden>
    <strong data-home-progress-count>0 of 36 sessions</strong>
    <div role="progressbar" aria-valuenow="0" data-home-progress-bar><span data-home-progress-fill></span></div>
   </div>
   <div class="hero-actions"><a class="hero-primary" href="dedicated-roadmap.html" data-home-primary-cta>Open the study plan</a></div>
   <ol class="week-list">
    ${[1,2,3,4,5,6].map(n=>`<li data-home-week="${n}"><span class="week-range">Week ${n}<span data-home-week-now hidden>Now</span></span><div class="week-item-body"><a class="week-topic" href="dedicated-roadmap.html#week-${n}">Week ${n}</a><span data-home-week-pill hidden></span></div></li>`).join('')}
   </ol>
  </section>
  <section id="panel-full" data-roadmap-panel="full"></section>
 </section>`;

 const emptyDom=boot(homeHtml,'/',['roadmap-mode.js'],w=>{
  w.Date=class extends Date {constructor(){super('2026-12-14T10:00:00Z');}};
 });
 let d=emptyDom.window.document;
 assert.equal(d.querySelector('[data-home-week="1"]').classList.contains('is-current-week'),true);
 assert.equal(d.querySelector('[data-home-week="1"] [data-home-week-now]').hidden,false);
 assert.equal(d.querySelector('[data-home-week="2"] [data-home-week-now]').hidden,true);
 assert.equal(d.querySelector('[data-home-progress]').hidden,true);
 assert.equal(d.querySelector('[data-home-primary-cta]').textContent,'Open the study plan');
 emptyDom.window.close();

 const activeProgress={'session-1-1':true,'session-1-2':true,'session-1-3':true,'session-1-4':true,'session-1-5':true,'session-1-review':true,'session-2-1':true,'session-2-2':true};
 const progressDom=boot(homeHtml,'/',['roadmap-mode.js'],w=>{
  w.Date=class extends Date {constructor(){super('2026-12-14T10:00:00Z');}};
  w.localStorage.setItem('sdb-dedicated-progress-v1',JSON.stringify(activeProgress));
 });
 d=progressDom.window.document;
 assert.equal(d.querySelector('[data-home-progress]').hidden,false);
 assert.equal(d.querySelector('[data-home-progress-count]').textContent,'8 of 36 sessions');
 assert.equal(d.querySelector('[data-home-progress-bar]').getAttribute('aria-valuenow'),'22');
 assert.equal(d.querySelector('[data-home-week="1"] [data-home-week-pill]').textContent,'6/6');
 assert.equal(d.querySelector('[data-home-week="1"] [data-home-week-pill]').classList.contains('is-complete'),true);
 assert.equal(d.querySelector('[data-home-week="2"] [data-home-week-pill]').textContent,'2/6');
 assert.equal(d.querySelector('[data-home-primary-cta]').textContent,'Continue Week 2');
 assert.equal(d.querySelector('[data-home-primary-cta]').getAttribute('href'),'dedicated-roadmap.html#week-2');
 progressDom.window.close();

 const deniedDom=boot(homeHtml,'/',['roadmap-mode.js'],w=>{
  w.Date=class extends Date {constructor(){super('2026-12-14T10:00:00Z');}};
  Object.defineProperty(w,'localStorage',{get(){throw new Error('denied');}});
 });
 d=deniedDom.window.document;
 assert.equal(d.querySelector('[data-home-week="1"]').classList.contains('is-current-week'),true);
 assert.equal(d.querySelector('[data-home-progress]').hidden,true);
 deniedDom.window.close();
});

test('reader toasts announce status, avoid narration dock overlap, handle clipboard failures, and honor reduced motion',async()=>{
 let scrollArgs=null,headingScroll=null;
 const dom=boot('<div class="post-content"><h2 id="foundations">Testing Foundations</h2></div>',chapter,['reader-shell.js'],w=>{
  w.matchMedia=q=>({matches:q==='(prefers-reduced-motion: reduce)',addEventListener(){}});
  w.scrollTo=opts=>{scrollArgs=opts;};
  w.navigator.clipboard={writeText:async()=>{throw new Error('denied');}};
 });
 const w=dom.window,d=w.document,h2=d.getElementById('foundations');
 h2.scrollIntoView=opts=>{headingScroll=opts;};
 d.querySelector('.back-to-top').click();
 assert.equal(scrollArgs.top,0);
 assert.equal(scrollArgs.behavior,'auto');
 h2.querySelector('.heading-anchor').click();
 await new Promise(resolve=>setImmediate(resolve));
 assert.equal(headingScroll.behavior,'auto');
 const toast=d.querySelector('.sdb-toast');
 assert.ok(toast);
 assert.equal(toast.getAttribute('role'),'status');
 assert.equal(toast.getAttribute('aria-live'),'polite');
 assert.equal(toast.textContent,'Could not copy section link');
 const readAloudCss=fs.readFileSync(path.join(root,'assets/read-aloud.css'),'utf8');
 assert.ok(readAloudCss.includes('body.has-read-aloud > .sdb-toast'));
 dom.window.close();
});

test('search supports slash focus shortcut and arrow-key navigation through results',()=>{
 const html=fs.readFileSync(path.join(root,'search.html'),'utf8').replace(/<script\b[^>]*>[\s\S]*?<\/script>/g,'');
 const rows=[
  {p:chapter.slice(1),t:'Scope one',s:'JavaScript',c:'Core',g:['concept'],m:10},
  {p:next.slice(1),t:'Scope two',s:'JavaScript',c:'Core',g:['concept'],m:12}
 ];
 const dom=boot(html,'/search.html?q=scope',['search-ui.js'],w=>{
  w.__SDB_SEARCH_DATA__=rows;
  w.StudyPublishedPaths=rows.map(r=>'/'+r.p);
 });
 const w=dom.window,d=w.document,q=d.querySelector('#q'),links=[...d.querySelectorAll('#results a.result-title')];
 assert.equal(links.length,2);
 d.body.dispatchEvent(new w.KeyboardEvent('keydown',{key:'/',bubbles:true,cancelable:true}));
 assert.equal(d.activeElement,q);
 const inInputEvent=new w.KeyboardEvent('keydown',{key:'/',bubbles:true,cancelable:true});
 q.dispatchEvent(inInputEvent);
 assert.equal(inInputEvent.defaultPrevented,false);
 q.dispatchEvent(new w.KeyboardEvent('keydown',{key:'ArrowDown',bubbles:true,cancelable:true}));
 assert.equal(d.activeElement,links[0]);
 links[0].dispatchEvent(new w.KeyboardEvent('keydown',{key:'ArrowDown',bubbles:true,cancelable:true}));
 assert.equal(d.activeElement,links[1]);
 links[1].dispatchEvent(new w.KeyboardEvent('keydown',{key:'ArrowUp',bubbles:true,cancelable:true}));
 assert.equal(d.activeElement,links[0]);
 links[0].dispatchEvent(new w.KeyboardEvent('keydown',{key:'ArrowUp',bubbles:true,cancelable:true}));
 assert.equal(d.activeElement,q);
 links[0].focus();
 links[0].dispatchEvent(new w.KeyboardEvent('keydown',{key:'Escape',bubbles:true,cancelable:true}));
 assert.equal(d.activeElement,q);
 dom.window.close();
});

test('revision controls track revealed answer count live',()=>{
 const html='<div class="post-content"><h1>Revision</h1><h2>Topic</h2><p><strong>Q:</strong> Q1?</p><p><strong>A:</strong> A1.</p><p><strong>Q:</strong> Q2?</p><p><strong>A:</strong> A2.</p></div>';
 const dom=boot(html,revision,['revision-ui.js']);
 const w=dom.window,d=w.document,hint=d.querySelector('.revision-controls p'),all=d.querySelector('[data-reveal-all]'),answers=d.querySelectorAll('.revision-answer');
 assert.equal(hint.textContent,'Try each question, then reveal its answer.');
 answers[0].open=true;
 answers[0].dispatchEvent(new w.Event('toggle'));
 assert.equal(hint.textContent,'1 of 2 answers revealed');
 all.click();
 assert.equal(hint.textContent,'2 of 2 answers revealed');
 assert.equal(all.getAttribute('aria-expanded'),'true');
 all.click();
 assert.equal(hint.textContent,'Try each question, then reveal its answer.');
 assert.equal(all.getAttribute('aria-expanded'),'false');
 dom.window.close();
});

test('chapter mock button announces status live without shifting the metadata bar',async()=>{
 let copiedText='';
 const dom=boot(article+'<div class="reader-meta"></div>',chapter,['reading-ui.js','roadmap-mode.js'],w=>{
  w.navigator.clipboard={writeText:async text=>{copiedText=text;}};
 });
 const d=dom.window.document,chip=d.querySelector('[data-mock-trigger="chapter"]');
 chip.click();
 await Promise.resolve();
 assert.match(copiedText,/\[MOCK-INTERVIEW\] Topic: Lexical Environment/);
 assert.equal(chip.textContent,'Copied prompt');
 const status=d.querySelector('[data-mock-status][role="status"]');
 assert.ok(status);
 assert.equal(status.getAttribute('aria-live'),'polite');
 assert.equal(status.classList.contains('read-aloud-status'),true);
 assert.match(status.textContent,/Lexical Environment/);
 dom.window.close();
});

test('falling behind or starting late never skips a prerequisite',()=>{
 for(const instant of ['2026-12-18T01:00:00Z','2027-04-01T01:00:00Z']){
  const dom=boot(dailyFlowFixture,'/dedicated-roadmap',['roadmap-mode.js'],w=>{
   w.Date=class extends Date {constructor(){super(instant);}};
  });
  const d=dom.window.document;
  assert.equal(d.querySelector('[data-week]:not([hidden])').id,'week-1');
  assert.equal(d.querySelector('[data-jump-next]').dataset.targetId,'day-2026-12-11');
  assert.equal(d.querySelector('#day-2026-12-11').open,true);
  dom.window.close();
 }
});

test('a session permalink follows progress on reload, across weeks and after a reset',()=>{
 const fixture=dailyFlowFixture.replace('<div data-overall-bar>', '<button data-dedicated-reset>Reset</button><div data-overall-bar>');
 const route='/dedicated-roadmap#day-2026-12-11';
 const dom=boot(fixture,route,['roadmap-mode.js'],w=>{w.confirm=()=>true;});
 const w=dom.window,d=w.document;
 const complete=id=>d.querySelector('#'+id+' [data-complete-next]').click();
 complete('day-2026-12-11');
 assert.equal(w.location.hash,'#day-2026-12-12');
 assert.equal(d.activeElement.closest('details').id,'day-2026-12-12');
 complete('day-2026-12-12');
 assert.equal(w.location.hash,'#day-2026-12-18');
 assert.equal(d.querySelector('#week-2').hidden,false);
 d.querySelector('[data-dedicated-reset]').click();
 assert.equal(d.querySelector('#week-1').hidden,false);
 assert.equal(w.location.hash,'#day-2026-12-11');
 assert.equal(d.querySelector('[data-overall-count]').textContent,'0 of 3 sessions');
 dom.window.close();
});

test('completing work in a second tab preserves the first tab’s saved checks',()=>{
 const dom=boot(dailyFlowFixture,'/dedicated-roadmap',['roadmap-mode.js']);
 const w=dom.window,d=w.document,key='sdb-dedicated-progress-v1';
 const remote=JSON.stringify({'session-1-1':true,'ch-tests':true});
 w.localStorage.setItem(key,remote);
 w.dispatchEvent(new w.StorageEvent('storage',{key,newValue:remote,storageArea:w.localStorage}));
 assert.equal(d.querySelector('[data-overall-count]').textContent,'1 of 3 sessions');
 d.querySelector('[data-session-id="session-1-review"]').click();
 assert.deepEqual(JSON.parse(w.localStorage.getItem(key)),{'session-1-1':true,'ch-tests':true,'session-1-review':true});
 w.localStorage.removeItem(key);
 w.dispatchEvent(new w.StorageEvent('storage',{key,newValue:null,storageArea:w.localStorage}));
 assert.equal(d.querySelector('[data-overall-count]').textContent,'0 of 3 sessions');
 dom.window.close();
});

test('review practice distinguishes a missed blocker, false alarms and silence without touching learner progress',()=>{
 const html=fs.readFileSync(path.join(root,'dedicated-roadmap.html'),'utf8');
 const dom=boot(html,'/dedicated-roadmap.html#review-lab',['roadmap-mode.js']);
 const w=dom.window,d=w.document,lab=d.getElementById('review-lab');
 assert.ok(lab);
 const before=w.localStorage.getItem('sdb-dedicated-progress-v1');
 const result=name=>lab.querySelector('[data-result="'+name+'"]').textContent;
 const set=(name,value)=>{
   const input=lab.querySelector('[data-metric="'+name+'"]');
   input.value=String(value); input.dispatchEvent(new w.Event('input',{bubbles:true}));
 };
 assert.equal(result('recall'),'93%');
 assert.equal(result('precision'),'100%');
 assert.match(result('decision'),/blocker/i);
 set('blockers',7); set('noise',5);
 assert.equal(result('recall'),'100%');
 assert.equal(result('precision'),'75%');
 assert.equal(result('f1'),'86%');
 assert.match(result('decision'),/precision/i);
 set('noise',0);
 assert.match(result('decision'),/human approval/i);
 set('blockers',0);set('other',0);
 assert.equal(result('precision'),'—');
 assert.equal(result('recall'),'0%');
 assert.equal(result('f1'),'0%');
 assert.equal(w.localStorage.getItem('sdb-dedicated-progress-v1'),before);
 w.close();
});
