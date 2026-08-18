(() => {
const C = window.MAYPAJO_CONFIG;
const KEY = "maypajo_bookings_v1";
const SLOTKEY = "maypajo_slots_v1";
const getBookings = () => JSON.parse(localStorage.getItem(KEY) || "[]");
const saveBookings = x => localStorage.setItem(KEY, JSON.stringify(x));
const getSlots = () => JSON.parse(localStorage.getItem(SLOTKEY) || "null") || C.defaultSlots;
const saveSlots = x => localStorage.setItem(SLOTKEY, JSON.stringify(x));
if(!localStorage.getItem(SLOTKEY)) saveSlots(C.defaultSlots);

const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
$("#year").textContent = new Date().getFullYear();

$(".menu-toggle")?.addEventListener("click",()=>$("#mainNav").classList.toggle("open"));
$$("[data-service]").forEach(b=>b.addEventListener("click",()=>{
  const value=b.dataset.service;
  const r=$$(`input[name="service"]`).find(x=>x.value===value);
  if(r){r.checked=true; updateConditionalFields(); showStep(2);}
}));
$$('a[href^="#"]').forEach(a=>a.addEventListener("click",()=>$("#mainNav")?.classList.remove("open")));

let step=1;
const showStep=n=>{
  step=n;
  $$(".form-step").forEach(x=>x.classList.toggle("active",+x.dataset.formStep===n));
  $$(".step").forEach(x=>x.classList.toggle("active",+x.dataset.step<=n));
  $("#backBtn").style.visibility=n===1?"hidden":"visible";
  $("#nextBtn").textContent=n===4?"Submit Booking":"Continue";
  if(n===3) updateConditionalFields();
  if(n===4) buildReview();
  document.querySelector("#book").scrollIntoView({behavior:"smooth",block:"start"});
};
$("#backBtn").addEventListener("click",()=>{if(step>1)showStep(step-1)});
$("#nextBtn").addEventListener("click",()=>{
  $("#formError").textContent="";
  if(!validateStep(step))return;
  if(step<4) showStep(step+1); else submitBooking();
});

function validateStep(n){
  if(n===1 && !$('input[name="service"]:checked')) return error("Please select a service.");
  if(n===2){
    if(!$("#bookingDate").value)return error("Please select a date.");
    if(!$("#timeSlot").value)return error("Please select an available time slot.");
  }
  if(n===3){
    const ids=["#fullName","#mobile","#email","#quantity"];
    for(const id of ids) if(!$(id).value.trim()) return error("Please complete all required fields.");
    if(!$("#email").checkValidity()) return error("Please enter a valid email address.");
    if(+$("#quantity").value<1)return error("Guests / quantity must be at least 1.");
  }
  if(n===4 && !$("#agree").checked)return error("Please confirm that you understand this is a booking request.");
  return true;
}
function error(m){$("#formError").textContent=m;return false}

const dateInput=$("#bookingDate");
const today=new Date(); today.setHours(0,0,0,0);
dateInput.min=new Date(today.getTime()-today.getTimezoneOffset()*60000).toISOString().slice(0,10);
dateInput.addEventListener("change",loadSlots);
function formatTime(t){let [h,m]=t.split(":");h=+h;let ap=h>=12?"PM":"AM";h=h%12||12;return `${h}:${m} ${ap}`}
function loadSlots(){
  const date=dateInput.value, sel=$("#timeSlot");
  sel.innerHTML='<option value="">Select a time slot</option>';
  if(!date)return;
  if(C.blockedDates.includes(date)){ $("#availabilityNote").textContent="This date is unavailable. Please choose another date."; return; }
  const bookings=getBookings();
  const slots=getSlots().filter(s=>s.active!==false);
  let available=0;
  slots.forEach(s=>{
    const used=bookings.filter(b=>b.date===date&&b.slotId===s.id&&b.status!=="Cancelled").length;
    const opt=document.createElement("option");
    opt.value=s.id;
    opt.textContent=`${formatTime(s.start)} – ${formatTime(s.end)}${used>=s.capacity?" — FULLY BOOKED":""}`;
    opt.disabled=used>=s.capacity;
    sel.appendChild(opt);
    if(used<s.capacity)available++;
  });
  $("#availabilityNote").textContent=available?`${available} time slot(s) available for this date.`:"No available time slots for this date.";
}
dateInput.addEventListener("input",loadSlots);

$$('input[name="service"]').forEach(x=>x.addEventListener("change",updateConditionalFields));
function updateConditionalFields(){
 const s=$('input[name="service"]:checked')?.value;
 $("#packageWrap").classList.toggle("hidden",s!=="Birthday Party");
 $("#companyWrap").classList.toggle("hidden",s!=="Business Meeting");
 $("#purposeWrap").classList.toggle("hidden",s!=="Business Meeting");
 $("#celebrantWrap").classList.toggle("hidden",s!=="Birthday Party");
 $("#ageWrap").classList.toggle("hidden",s!=="Birthday Party");
}
function getData(){
 const service=$('input[name="service"]:checked')?.value;
 const slot=getSlots().find(x=>x.id===$("#timeSlot").value);
 return {
  service,date:$("#bookingDate").value,slotId:slot?.id||"",time:slot?`${formatTime(slot.start)} – ${formatTime(slot.end)}`:"",
  fullName:$("#fullName").value.trim(),mobile:$("#mobile").value.trim(),email:$("#email").value.trim(),
  quantity:$("#quantity").value,package:$("#package").value,company:$("#company").value.trim(),purpose:$("#purpose").value.trim(),
  celebrant:$("#celebrant").value.trim(),age:$("#age").value,notes:$("#notes").value.trim()
 };
}
function buildReview(){
 const d=getData();
 $("#review").innerHTML=Object.entries({
  "Service":d.service,"Date":d.date,"Time":d.time,"Name":d.fullName,"Mobile":d.mobile,"Email":d.email,
  "Guests / Quantity":d.quantity,
  ...(d.service==="Birthday Party"?{"Package":d.package,"Celebrant":d.celebrant||"—","Age":d.age||"—"}:{}),
  ...(d.service==="Business Meeting"?{"Company":d.company||"—","Purpose":d.purpose||"—"}:{}),
  "Notes":d.notes||"—"
 }).map(([k,v])=>`<div><small>${escapeHtml(k)}</small><br><b>${escapeHtml(v)}</b></div>`).join("");
}
function escapeHtml(v){return String(v).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#039;"}[c]))}
function makeRef(){
 const d=new Date(), y=d.getFullYear(), n=String(getBookings().length+1).padStart(4,"0");
 return `MAY-${y}-${n}`;
}
function submitBooking(){
 const d=getData(), bookings=getBookings();
 const slot=getSlots().find(x=>x.id===d.slotId);
 const used=bookings.filter(b=>b.date===d.date&&b.slotId===d.slotId&&b.status!=="Cancelled").length;
 if(!slot || used>=slot.capacity){error("That time slot was just filled. Please choose another slot.");loadSlots();showStep(2);return}
 d.reference=makeRef(); d.status="Pending"; d.createdAt=new Date().toISOString();
 bookings.push(d);saveBookings(bookings);
 $("#confirmation").innerHTML=`<div class="confirmation">${Object.entries({Reference:d.reference,Service:d.service,Date:d.date,Time:d.time,Name:d.fullName,Status:d.status}).map(([k,v])=>`<div class="confirmation-row"><span>${escapeHtml(k)}</span><b>${escapeHtml(v)}</b></div>`).join("")}</div>`;
 $("#modal").classList.remove("hidden");
 $("#bookingForm").reset(); $("#timeSlot").innerHTML='<option value="">Select a date first</option>'; showStep(1);
}
$("#modalDone").addEventListener("click",()=>{ $("#modal").classList.add("hidden"); location.hash="home"; location.reload(); });
$(".modal-close")?.addEventListener("click",()=>$("#modal").classList.add("hidden"));
updateConditionalFields(); showStep(1);
})();