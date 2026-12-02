import { reportMarkup, activityRows, activityRowsMarkup, sourceRowCount } from './report.js';

const iconPaths={panel:'<rect x="3" y="3" width="18" height="18" rx="2"/><path d="M9 3v18"/>',owl:'<path d="M5 3v5a7 7 0 0 0 14 0V3l-4 3H9L5 3Z"/><circle cx="9" cy="10" r="1"/><circle cx="15" cy="10" r="1"/><path d="m10 14 2 2 2-2"/>',plus:'<path d="M12 5v14M5 12h14"/>',apps:'<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/>',domain:'<path d="M12 3 2 8l10 5 10-5-10-5ZM2 12l10 5 10-5M2 16l10 5 10-5"/>',plug:'<path d="M8 3v5M16 3v5M6 8h12v3a6 6 0 0 1-12 0V8ZM12 17v4"/>',chat:'<path d="M21 11.5a8.4 8.4 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.4 8.4 0 0 1-3.8-.9L3 21l1.9-5.7a8.4 8.4 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.4 8.4 0 0 1 3.8-.9h.5a8.5 8.5 0 0 1 8 8v.5Z"/>',more:'<circle cx="5" cy="12" r="1"/><circle cx="12" cy="12" r="1"/><circle cx="19" cy="12" r="1"/>',settings:'<path d="m9 3-.5 2-2 1-2-.5-2 3L4 10v3l-1.5 1.5 2 3 2-.5 2 1 .5 2h4l.5-2 2-1 2 .5 2-3L18 13v-3l1.5-1.5-2-3-2 .5-2-1L13 3H9Z"/><circle cx="11" cy="11.5" r="3"/>',bell:'<path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9M10 21h4"/>',chevron:'<path d="m9 5 7 7-7 7"/>',copy:'<rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V4a1 1 0 0 0-1-1H4a1 1 0 0 0-1 1v11a1 1 0 0 0 1 1h4"/>',print:'<path d="M6 8V3h12v5M6 17H3V8h18v9h-3"/><rect x="6" y="13" width="12" height="8"/><path d="M17 10h1"/>'};
const icon=(name)=>`<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${iconPaths[name]||iconPaths.apps}</svg>`;
const recents=['Ideal daily active users','Generate bar chart of quarterly EV sales','Release Blockers by Release Version','New Deal Closed email','Pipeline coverage by segment','Churn risk scoring for enterprise accounts','Lead source attribution explorer','Weekly revenue digest',"Contacts with job title 'Manager'",'EV adoption by state, 2024','Support ticket deflection rate'];
document.querySelector('#app-sidebar').innerHTML=`<a class="workspace-brand" href="#report"><img src="./assets/ZE1eu.svg" alt="">WisdomAI${icon('chevron')}</a><div class="app-nav" aria-label="Workspace navigation">${[['owl','Owls'],['plus','New Chat'],['apps','Apps'],['domain','Domains'],['plug','Connections'],['chat','Chat'],['more','More'],['settings','Settings']].map(([key,label],i)=>`<div class="nav-item ${i===0?'is-current':''}">${icon(key)}<span>${label}</span></div>`).join('')}</div><div class="sidebar-recents"><p class="sidebar-label">Recent</p>${recents.map(text=>`<div class="recent-item" title="${text.replaceAll('"','&quot;')}">${text}</div>`).join('')}</div><div class="sidebar-bottom"><div class="nav-item">${icon('bell')}<span>Notifications</span><span class="notification-count">2</span></div><div class="nav-item"><span class="avatar workspace-avatar">W</span><span>WisdomAI</span></div><div class="nav-item"><span class="avatar">WJ</span><span>Woo-Mi Jeong</span></div></div>`;
document.querySelector('#report').innerHTML=reportMarkup();
document.querySelector('#sidebar-toggle').innerHTML=icon('panel');
document.querySelector('#copy-link').innerHTML=icon('copy');
document.querySelector('#print-report').innerHTML=icon('print');

const narrow=matchMedia('(max-width:900px)');
const sidebarToggle=document.querySelector('#sidebar-toggle');
const backdrop=document.querySelector('.sidebar-backdrop');
function syncSidebar(){const opened=narrow.matches?document.body.classList.contains('sidebar-open'):!document.body.classList.contains('sidebar-collapsed');sidebarToggle.setAttribute('aria-expanded',String(opened));document.querySelector('#app-sidebar').inert=!opened;backdrop.hidden=!(narrow.matches&&opened)}
sidebarToggle.addEventListener('click',()=>{document.body.classList.toggle(narrow.matches?'sidebar-open':'sidebar-collapsed');syncSidebar()});
backdrop.addEventListener('click',()=>{document.body.classList.remove('sidebar-open');syncSidebar()});
document.addEventListener('keydown',event=>{if(event.key==='Escape'){document.body.classList.remove('sidebar-open');syncSidebar()}});
narrow.addEventListener('change',syncSidebar);syncSidebar();
let toastTimeout;
function toast(message){const node=document.querySelector('#toast');node.textContent=message;node.hidden=false;clearTimeout(toastTimeout);toastTimeout=setTimeout(()=>{node.hidden=true},2500)}
document.querySelector('#copy-link').addEventListener('click',async()=>{try{await navigator.clipboard.writeText(location.href.split('#')[0]);toast('Report link copied')}catch{toast('Copy the report link from your address bar')}});
document.querySelector('#print-report').addEventListener('click',()=>window.print());

let currentPage=0;
const pageSize=document.querySelector('#activity-page-size');
if(pageSize)pageSize.innerHTML='<option value="5">5</option><option value="10" selected>10</option>';
const availability=document.createElement('p');
availability.className='activity-availability';
availability.textContent=`${activityRows.length} of ${sourceRowCount} source rows are available in this preview.`;
document.querySelector('.activity-pagination')?.after(availability);
document.querySelector('#activity-next')?.removeAttribute('title');
function refreshActivity(){const selector=document.querySelector('#activity-page-size');const size=Number(selector?.value)||10;const pages=Math.max(1,Math.ceil(activityRows.length/size));currentPage=Math.min(currentPage,pages-1);const start=currentPage*size;const visible=activityRows.slice(start,start+size);document.querySelector('#activity-table-body').innerHTML=activityRowsMarkup(visible);const range=document.querySelector('#activity-range');if(range)range.textContent=`Showing ${start+1}–${Math.min(start+size,activityRows.length)} of ${activityRows.length} available rows`;const previous=document.querySelector('#activity-prev');const next=document.querySelector('#activity-next');if(previous)previous.disabled=currentPage===0;if(next)next.disabled=currentPage===pages-1}
document.querySelector('#activity-page-size')?.addEventListener('change',()=>{currentPage=0;refreshActivity()});
document.querySelector('#activity-prev')?.addEventListener('click',()=>{currentPage--;refreshActivity()});
document.querySelector('#activity-next')?.addEventListener('click',()=>{currentPage++;refreshActivity()});
if(document.querySelector('#activity-table-body'))refreshActivity();

document.querySelector('a[href="#zero-activity-rows"]')?.addEventListener('click',event=>{event.preventDefault();const rowIndex=activityRows.findIndex(row=>row.customer==='avtal'&&row.role==='Admin');currentPage=Math.floor(rowIndex/(Number(pageSize?.value)||10));refreshActivity();document.querySelector('#zero-activity-rows')?.scrollIntoView({block:'center'});history.replaceState(null,'','#zero-activity-rows')});

document.querySelectorAll('a[href^="#"]').forEach(link=>link.addEventListener('click',()=>{if(narrow.matches){document.body.classList.remove('sidebar-open');syncSidebar()}}));
