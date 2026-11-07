const STORAGE_KEY = "whatsOnMyPlate.v1";
const $ = (id) => document.getElementById(id);
const today = new Date();
const isoToday = localDate(today);
let plans = loadPlans();
let currentView = "all";
let deferredInstallPrompt = null;

function localDate(date) {
  const y = date.getFullYear();
  const m = String(date.getMonth()+1).padStart(2,"0");
  const d = String(date.getDate()).padStart(2,"0");
  return `${y}-${m}-${d}`;
}
function loadPlans() {
  try { const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]"); return Array.isArray(saved) ? saved : []; }
  catch { return []; }
}
function savePlans() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(plans));
  render();
}
function uid() { return (crypto.randomUUID ? crypto.randomUUID() : `${Date.now()}-${Math.random().toString(16).slice(2)}`); }
function dateLabel(value, level) {
  if (!value) return "";
  if (level === "year") return value.slice(0,4);
  if (level === "month") {
    const [y,m] = value.split("-");
    return new Date(Number(y),Number(m)-1,1).toLocaleDateString(undefined,{month:"long",year:"numeric"});
  }
  const d = new Date(`${value}T00:00:00`);
  return d.toLocaleDateString(undefined,{day:"numeric",month:"short",year:"numeric"});
}
function weekStart(date) {
  const d = new Date(date); d.setHours(0,0,0,0);
  const day = d.getDay(); d.setDate(d.getDate() - ((day + 6) % 7)); return d;
}
function inCurrentView(plan) {
  const d = plan.date || "";
  if (currentView === "all") return true;
  if (currentView === "year") return plan.level === "year" ? d.slice(0,4) === String(today.getFullYear()) : d.slice(0,4) === String(today.getFullYear());
  if (currentView === "month") return d.slice(0,7) === isoToday.slice(0,7);
  if (currentView === "day") return d === isoToday;
  if (currentView === "week") {
    const start = weekStart(today); const end = new Date(start); end.setDate(end.getDate()+6);
    const target = new Date(`${d.length===4?d+"-01-01":d.length===7?d+"-01":d}T00:00:00`);
    return !Number.isNaN(target.getTime()) && target >= start && target <= end;
  }
  return true;
}
function filteredPlans() {
  const query = $("searchInput").value.trim().toLowerCase();
  const category = $("categoryFilter").value;
  const status = $("statusFilter").value;
  return plans.filter(p => inCurrentView(p))
    .filter(p => category === "all" || p.category === category)
    .filter(p => status === "all" || p.status === status)
    .filter(p => !query || `${p.title} ${p.notes||""} ${p.category}`.toLowerCase().includes(query))
    .sort((a,b) => (a.date||"").localeCompare(b.date||"") || (b.createdAt||0)-(a.createdAt||0));
}
function escapeHTML(value="") {
  return String(value).replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
}
function render() {
  $("totalCount").textContent = plans.length;
  $("activeCount").textContent = plans.filter(p=>p.status==="In Progress").length;
  $("doneCount").textContent = plans.filter(p=>p.status==="Completed").length;
  $("progressPercent").textContent = `${plans.length ? Math.round(plans.filter(p=>p.status==="Completed").length/plans.length*100) : 0}%`;
  const names = {all:"Everything on your plate",year:"This year's plate",month:"This month's plate",week:"This week's plate",day:"Today's plate"};
  $("listTitle").textContent = names[currentView];
  const list = filteredPlans();
  $("resultCount").textContent = `${list.length} ${list.length===1?"plan":"plans"}`;
  $("plansList").innerHTML = list.map(p => `
    <article class="plan-card ${p.status==="Completed"?"completed":""}">
      <span class="plan-accent"></span>
      <div class="plan-main">
        <div class="plan-topline"><span class="plan-title">${escapeHTML(p.title)}</span><span class="pill status-${p.status.toLowerCase().replaceAll(" ","-")}">${escapeHTML(p.status)}</span></div>
        <div class="plan-meta"><span>◷ ${escapeHTML(dateLabel(p.date,p.level))}</span><span>▦ ${escapeHTML(p.level[0].toUpperCase()+p.level.slice(1))}</span><span>• ${escapeHTML(p.category)}</span></div>
        ${p.notes ? `<p class="plan-notes">${escapeHTML(p.notes)}</p>` : ""}
      </div>
      <div class="plan-actions">
        <button class="small-button" data-action="edit" data-id="${escapeHTML(p.id)}">Edit</button>
        <button class="small-button" data-action="delete" data-id="${escapeHTML(p.id)}">Delete</button>
      </div>
    </article>`).join("");
  $("emptyState").classList.toggle("show", list.length===0);
  $("plansList").style.display = list.length ? "grid" : "none";
}
function openDialog(plan=null) {
  $("planForm").reset();
  $("planId").value = plan?.id || "";
  $("dialogTitle").textContent = plan ? "Edit your plan" : "Add to my plate";
  $("planTitle").value = plan?.title || "";
  $("planLevel").value = plan?.level || "day";
  $("planCategory").value = plan?.category || "University";
  $("planDate").value = plan?.date || isoToday;
  $("planStatus").value = plan?.status || "Planned";
  $("planNotes").value = plan?.notes || "";
  $("planDialog").showModal();
  $("planTitle").focus();
}
function closeDialog() { $("planDialog").close(); }
function toast(message) {
  $("toast").textContent = message; $("toast").classList.add("show");
  setTimeout(()=>$("toast").classList.remove("show"),2300);
}
function saveForm(event) {
  event.preventDefault();
  const id = $("planId").value;
  const old = plans.find(p=>p.id===id);
  const plan = {
    id: id || uid(), title: $("planTitle").value.trim(), level: $("planLevel").value,
    category: $("planCategory").value, date: $("planDate").value,
    status: $("planStatus").value, notes: $("planNotes").value.trim(),
    createdAt: old?.createdAt || Date.now(), updatedAt: Date.now()
  };
  if (!plan.title || !plan.date) return;
  plans = id ? plans.map(p=>p.id===id?plan:p) : [plan,...plans];
  localStorage.setItem(STORAGE_KEY,JSON.stringify(plans));
  closeDialog(); render(); toast(id ? "Plan updated." : "Added to your plate.");
}
function exportBackup() {
  const data = {app:"What's on my plate",version:1,exportedAt:new Date().toISOString(),plans};
  const blob = new Blob([JSON.stringify(data,null,2)],{type:"application/json"});
  const url = URL.createObjectURL(blob); const a = document.createElement("a");
  a.href=url; a.download=`whats-on-my-plate-backup-${isoToday}.json`; a.click(); URL.revokeObjectURL(url);
  toast("Backup downloaded.");
}
function importBackup(file) {
  const reader = new FileReader();
  reader.onload = () => {
    try {
      const parsed = JSON.parse(reader.result);
      const incoming = Array.isArray(parsed) ? parsed : parsed.plans;
      if (!Array.isArray(incoming) || !incoming.every(p=>p && typeof p.title==="string" && p.date)) throw new Error("Invalid backup");
      if (!confirm(`Restore ${incoming.length} plans? This replaces the plans currently saved in this browser.`)) return;
      plans = incoming; savePlans(); toast("Backup restored.");
    } catch { alert("That file doesn't look like a valid What's on my plate backup."); }
    $("importInput").value = "";
  };
  reader.readAsText(file);
}
$("todayLabel").textContent = today.toLocaleDateString(undefined,{weekday:"long",day:"numeric",month:"long",year:"numeric"}).toUpperCase();
$("addPlanBtn").addEventListener("click",()=>openDialog());
$("emptyAddBtn").addEventListener("click",()=>openDialog());
$("closeDialog").addEventListener("click",closeDialog);
$("cancelDialog").addEventListener("click",closeDialog);
$("planForm").addEventListener("submit",saveForm);
document.querySelectorAll(".view-tab").forEach(btn=>btn.addEventListener("click",()=>{
  currentView=btn.dataset.view;
  document.querySelectorAll(".view-tab").forEach(b=>{b.classList.toggle("active",b===btn);b.setAttribute("aria-selected",String(b===btn));});
  render();
}));
["searchInput","categoryFilter","statusFilter"].forEach(id=>$(id).addEventListener(id==="searchInput"?"input":"change",render));
$("plansList").addEventListener("click",event=>{
  const btn=event.target.closest("button[data-action]"); if(!btn)return;
  const plan=plans.find(p=>p.id===btn.dataset.id); if(!plan)return;
  if(btn.dataset.action==="edit") openDialog(plan);
  if(btn.dataset.action==="delete" && confirm(`Delete "${plan.title}"?`)) {plans=plans.filter(p=>p.id!==plan.id);savePlans();toast("Plan deleted.");}
});
$("exportBtn").addEventListener("click",exportBackup);
$("importInput").addEventListener("change",e=>{if(e.target.files[0])importBackup(e.target.files[0]);});
window.addEventListener("beforeinstallprompt",event=>{
  event.preventDefault();deferredInstallPrompt=event;$("installBtn").hidden=false;
});
$("installBtn").addEventListener("click",async()=>{
  if(!deferredInstallPrompt)return;deferredInstallPrompt.prompt();
  await deferredInstallPrompt.userChoice;deferredInstallPrompt=null;$("installBtn").hidden=true;
});
if("serviceWorker" in navigator && location.protocol!=="file:") {
  window.addEventListener("load",()=>navigator.serviceWorker.register("./sw.js").catch(err=>console.warn("PWA offline setup:",err)));
}
render();
