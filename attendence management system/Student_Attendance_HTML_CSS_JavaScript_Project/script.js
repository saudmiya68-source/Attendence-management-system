// AttendEase - HTML, CSS and JavaScript only.
// Data is stored in this browser using localStorage (no Python/backend required).
const STORE_KEY = "attendease_students_v1";
const ATT_KEY = "attendease_attendance_v1";
let students = JSON.parse(localStorage.getItem(STORE_KEY) || "[]");
let attendance = JSON.parse(localStorage.getItem(ATT_KEY) || "{}");
const $ = id => document.getElementById(id);
const today = new Date().toISOString().slice(0,10);
$("attendanceDate").value = today;
$("todayLabel").textContent = today;

function saveData(){localStorage.setItem(STORE_KEY,JSON.stringify(students));localStorage.setItem(ATT_KEY,JSON.stringify(attendance));}
function notify(message){const toast=$("toast");toast.textContent=message;toast.classList.add("show");setTimeout(()=>toast.classList.remove("show"),2400);}
function recordsForDate(day){return attendance[day]||{};}
function studentStats(student){
  let total=0,present=0;
  Object.values(attendance).forEach(day=>{if(day[student.id]){total++;if(day[student.id]==="Present")present++;}});
  return {total,present,percent:total?Math.round(present/total*1000)/10:0};
}
function progress(percent){return `<span class="progress-line"><span style="width:${percent}%"></span></span><b class="${percent<75?'low-text':''}">${percent}%</b>`;}
function render(){
  const todayRecords=recordsForDate(today);
  const marked=Object.keys(todayRecords).length;
  $("totalStudents").textContent=students.length;
  $("markedToday").textContent=marked;
  $("presentToday").textContent=Object.values(todayRecords).filter(x=>x==="Present").length;
  $("studentCount").textContent=`${students.length} students`;
  $("dashboardRows").innerHTML=students.map(s=>{const st=studentStats(s);return `<tr><td class="mono">${escapeHTML(s.roll)}</td><td class="student-name">${escapeHTML(s.name)}</td><td>${escapeHTML(s.className)}</td><td>${st.total}</td><td>${st.present}</td><td>${progress(st.percent)}</td></tr>`;}).join("")||emptyRow(6,"No students yet. Add your first student to get started.");
  renderStudents();renderAttendance();renderReports();
}
function emptyRow(cols,msg){return `<tr><td colspan="${cols}" class="empty">${msg}</td></tr>`;}
function escapeHTML(value){return String(value).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));}
function renderStudents(){
 const q=($("studentSearch").value||"").toLowerCase();
 const list=students.filter(s=>(s.roll+" "+s.name+" "+s.className).toLowerCase().includes(q));
 $("studentRows").innerHTML=list.map(s=>`<tr><td class="mono">${escapeHTML(s.roll)}</td><td class="student-name">${escapeHTML(s.name)}</td><td>${escapeHTML(s.className)}</td><td><button class="btn danger small" data-delete="${s.id}">Delete</button></td></tr>`).join("")||emptyRow(4,"No matching students.");
}
function renderAttendance(){
 const day=$("attendanceDate").value||today, data=recordsForDate(day);
 $("attendanceCount").textContent=`${students.length} student record(s)`;
 $("attendanceRows").innerHTML=students.map(s=>{const status=data[s.id]||"Present";return `<tr><td class="mono">${escapeHTML(s.roll)}</td><td class="student-name">${escapeHTML(s.name)}</td><td>${escapeHTML(s.className)}</td><td><select class="status-select ${status.toLowerCase()}" data-status="${s.id}"><option ${status==="Present"?"selected":""}>Present</option><option ${status==="Absent"?"selected":""}>Absent</option></select></td></tr>`;}).join("")||emptyRow(4,"Add students before marking attendance.");
}
function renderReports(){
 const q=($("reportSearch").value||"").toLowerCase();
 const list=students.filter(s=>(s.roll+" "+s.name+" "+s.className).toLowerCase().includes(q));
 $("reportRows").innerHTML=list.map(s=>{const st=studentStats(s);const status=st.total&&st.percent<75?'<span class="status-badge warning">Below target</span>':'<span class="status-badge good">On track</span>';return `<tr><td class="mono">${escapeHTML(s.roll)}</td><td class="student-name">${escapeHTML(s.name)}</td><td>${escapeHTML(s.className)}</td><td>${st.total}</td><td>${st.present}</td><td>${progress(st.percent)}</td><td>${status}</td></tr>`;}).join("")||emptyRow(7,"No report data available.");
}
$("studentForm").addEventListener("submit",e=>{
 e.preventDefault();const roll=$("rollNo").value.trim(),name=$("studentName").value.trim(),className=$("className").value.trim();
 if(students.some(s=>s.roll.toLowerCase()===roll.toLowerCase())){notify("This roll number already exists.");return;}
 students.push({id:Date.now().toString(),roll,name,className});saveData();e.target.reset();render();notify("Student added successfully.");
});
$("studentRows").addEventListener("click",e=>{
 const id=e.target.dataset.delete;if(!id)return;const student=students.find(s=>s.id===id);if(!student||!confirm(`Delete ${student.name} and their attendance records?`))return;
 students=students.filter(s=>s.id!==id);Object.keys(attendance).forEach(day=>delete attendance[day][id]);saveData();render();notify("Student deleted.");
});
$("studentSearch").addEventListener("input",renderStudents);
$("reportSearch").addEventListener("input",renderReports);
$("attendanceDate").addEventListener("change",renderAttendance);
$("saveAttendance").addEventListener("click",()=>{
 const day=$("attendanceDate").value;if(!day){notify("Please choose a date.");return;}
 attendance[day]={};document.querySelectorAll("[data-status]").forEach(select=>attendance[day][select.dataset.status]=select.value);
 saveData();render();notify("Attendance saved for "+day+".");
});
$("exportCsv").addEventListener("click",()=>{
 const rows=[["Roll No","Name","Class","Total Days","Present","Attendance %"]];
 students.forEach(s=>{const st=studentStats(s);rows.push([s.roll,s.name,s.className,st.total,st.present,st.percent]);});
 const csv=rows.map(row=>row.map(v=>`"${String(v).replace(/"/g,'""')}"`).join(",")).join("\r\n");
 const blob=new Blob([csv],{type:"text/csv;charset=utf-8;"}),url=URL.createObjectURL(blob),a=document.createElement("a");
 a.href=url;a.download="attendance_report.csv";a.click();URL.revokeObjectURL(url);
});
document.querySelectorAll("[data-page]").forEach(btn=>btn.addEventListener("click",()=>showPage(btn.dataset.page)));
document.querySelectorAll("[data-go]").forEach(btn=>btn.addEventListener("click",()=>showPage(btn.dataset.go)));
function showPage(id){
 document.querySelectorAll(".page").forEach(p=>p.classList.toggle("active",p.id===id));
 document.querySelectorAll(".nav-link").forEach(b=>b.classList.toggle("active",b.dataset.page===id));
 $("pageTitle").textContent=({dashboard:"Overview",students:"Students",attendance:"Daily attendance",reports:"Reports & analytics"})[id];
 if(id==="attendance")renderAttendance();if(id==="reports")renderReports();
}
$("resetData").addEventListener("click",()=>{if(confirm("Clear all student and attendance data stored in this browser?")){students=[];attendance={};saveData();render();notify("Demo data cleared.");}});
$("menuToggle").addEventListener("click",()=>$("sidebar").classList.toggle("menu-open"));
render();
