import { reportMarkup, activityRows, activityRowsMarkup, sourceRowCount } from './report.js';
import { sidebarMarkup, initSidebar } from './sidebar.js';

document.querySelector('#app-sidebar').innerHTML = sidebarMarkup();
document.querySelector('#report').innerHTML = reportMarkup();
initSidebar();

let toastTimeout;
function toast(message) {
  const node = document.querySelector('#toast');
  node.textContent = message;
  node.hidden = false;
  clearTimeout(toastTimeout);
  toastTimeout = setTimeout(() => { node.hidden = true; }, 2500);
}
const more = document.querySelector('#report-more');
const actionMenu = document.querySelector('#report-actions-menu');
function closeActions(restoreFocus = false) {
  actionMenu.hidden = true;
  more.setAttribute('aria-expanded', 'false');
  if (restoreFocus) more.focus();
}
async function copyReportLink() {
  closeActions();
  try {
    await navigator.clipboard.writeText(location.href.split('#')[0]);
    toast('Report link copied');
  } catch {
    toast('Copy the report link from your address bar');
  }
}
document.querySelector('#share-report').addEventListener('click', copyReportLink);
document.querySelector('#copy-link').addEventListener('click', copyReportLink);
document.querySelector('#print-report').addEventListener('click', () => { closeActions(); window.print(); });
more.addEventListener('click', () => {
  const opening = actionMenu.hidden;
  actionMenu.hidden = !opening;
  more.setAttribute('aria-expanded', String(opening));
  if (opening) actionMenu.querySelector('button').focus();
});
document.addEventListener('pointerdown', event => {
  if (!actionMenu.contains(event.target) && !more.contains(event.target)) closeActions();
});
more.addEventListener('keydown', event => {
  if (event.key === 'ArrowDown') {
    event.preventDefault();
    actionMenu.hidden = false;
    more.setAttribute('aria-expanded', 'true');
    actionMenu.querySelector('button').focus();
  }
});
actionMenu.addEventListener('keydown', event => {
  if (event.key === 'Escape') { event.preventDefault(); closeActions(true); return; }
  const items = [...actionMenu.querySelectorAll('button')];
  const current = items.indexOf(document.activeElement);
  if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
    event.preventDefault();
    items[(current + (event.key === 'ArrowDown' ? 1 : -1) + items.length) % items.length].focus();
  }
});
actionMenu.addEventListener('focusout', event => {
  if (event.relatedTarget && !actionMenu.contains(event.relatedTarget) && event.relatedTarget !== more) closeActions();
});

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

