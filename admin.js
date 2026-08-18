(() => {
const C=window.MAYPAJO_CONFIG, KEY="maypajo_bookings_v1", SLOTKEY="maypajo_slots_v1";
const $=s=>document.querySelector(s);
const getB=()=>JSON.parse(localStorage.getItem(KEY)||"[]");
const saveB=x=>localStorage.setItem(KEY,JSON.stringify(x));
const getS=()=>JSON.parse(localStorage.getItem(SLOTKEY)||"null")||C.defaultSlots;
const saveS=x=>localStorage.setItem(SLOTKEY,JSON.stringify(x));
const esc=v=>String(v??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#039;"}[c]));
const fmt=t=>{let [h,m]=t.split(":");h=+h;let a=h>=12?"PM":"AM";h=h%12||12;return `${h}:${m} ${a}`};
const logged=()=>sessionStorage.getItem("maypajo_admin")==="1";
function boot(){if(logged()){ $("#loginPanel").classList.add("hidden");$("#dashboard").classList.remove("hidden");render()}else{$("#loginPanel").classList.remove("hidden");$("#dashboard").classList.add("hidden")}}
$("#loginForm").addEventListener("submit",e=>{e.preventDefault();if($("#adminPassword").value===C.adminPassword){sessionStorage.setItem("maypajo_admin","1");$("#loginError").textContent="";boot()}else $("#loginError").textContent="Incorrect password."});
$("#logoutBtn").addEventListener("click",()=>{sessionStorage.removeItem("maypajo_admin");boot()});
$("#filterStatus").addEventListener("change",renderBookings);$("#filterService").addEventListener("change",renderBookings);
function render(){renderStats();renderBookings();renderSlots()}
function renderStats(){const b=getB();const items=[["Total",b.length],["Pending",b.filter(x=>x.status==="Pending").length],["Confirmed",b.filter(x=>x.status==="Confirmed").length],["Completed",b.filter(x=>x.status==="Completed").length],["Cancelled",b.filter(x=>x.status==="Cancelled").length]];$("#stats").innerHTML=items.map(x=>`<div class="stat"><b>${x[1]}</b><small>${x[0]}</small></div>`).join("")}
function renderBookings(){
 const status=$("#filterStatus").value,service=$("#filterService").value;
 let b=getB().filter(x=>(!status||x.status===status)&&(!service||x.service===service));
 b.sort((a,z)=>(z.createdAt||"").localeCompare(a.createdAt||""));
 $("#bookingRows").innerHTML=b.length?b.map(x=>`<tr>
 <td><b>${esc(x.reference)}</b></td><td>${esc(x.fullName)}<br><small>${esc(x.mobile)}</small></td><td>${esc(x.service)}</td><td>${esc(x.date)}</td><td>${esc(x.time)}</td>
 <td><span class="status ${esc(x.status)}">${esc(x.status)}</span></td>
 <td><button class="action-btn" onclick="window.viewBooking('${esc(x.reference)}')">View</button></td></tr>`).join(""):`<tr><td colspan="7" class="muted">No bookings found.</td></tr>`;
}
window.viewBooking=ref=>{
 const b=getB().find(x=>x.reference===ref);if(!b)return;
 const next=prompt(`Booking ${ref}\nCustomer: ${b.fullName}\nService: ${b.service}\nDate: ${b.date}\nTime: ${b.time}\nGuests/Qty: ${b.quantity}\n\nCurrent status: ${b.status}\n\nEnter new status: Pending, Confirmed, Completed, or Cancelled`,b.status);
 if(["Pending","Confirmed","Completed","Cancelled"].includes(next)){b.status=next;saveB(getB().map(x=>x.reference===ref?b:x));render()}else if(next!==null)alert("No changes made.");
};
function renderSlots(){
 const slots=getS().sort((a,b)=>a.start.localeCompare(b.start));
 const b=getB();
 $("#slotsList").innerHTML=slots.map(s=>{
  const used=b.filter(x=>x.slotId===s.id&&x.status!=="Cancelled").length;
  return `<div class="slot-item"><div class="slot-meta"><b>${fmt(s.start)} – ${fmt(s.end)}</b><small>Default reusable slot · Capacity ${s.capacity} · ${used} active booking(s)</small></div><div class="slot-actions"><button class="action-btn" onclick="window.deleteSlot('${esc(s.id)}')">Delete</button></div></div>`
 }).join("");
}
window.deleteSlot=id=>{if(!confirm("Delete this reusable time slot?"))return;saveS(getS().filter(x=>x.id!==id));renderSlots()};
$("#addSlotBtn").addEventListener("click",()=>$("#slotModal").classList.remove("hidden"));
$("#slotClose").addEventListener("click",()=>$("#slotModal").classList.add("hidden"));
$("#slotForm").addEventListener("submit",e=>{
 e.preventDefault();const s=getS();s.push({id:"slot-"+Date.now(),start:$("#slotStart").value,end:$("#slotEnd").value,capacity:+$("#slotCapacity").value,active:true});saveS(s);$("#slotForm").reset();$("#slotModal").classList.add("hidden");renderSlots()
});
boot();
})();