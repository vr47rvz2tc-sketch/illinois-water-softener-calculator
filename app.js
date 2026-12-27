window.CALC_CONFIG={"cities": {"champaign": {"name": "Champaign-Urbana", "value": 16.3, "range": "15–17.5", "note": "Approximate regional planning range for hard Central Illinois groundwater. Illinois American Water lime-softens Champaign-Urbana municipal water, so finished tap water may be much softer. Test your tap."}, "bloomington": {"name": "Bloomington-Normal", "value": 17.2, "range": "15.8–18.7", "note": "Approximate regional planning range. Bloomington and Normal have separate water systems and treatment; confirm hardness at your own tap."}, "peoria": {"name": "Peoria", "value": 15.2, "range": "about 15.2", "note": "Approximate published estimate based on about 260 mg/L. Other Peoria estimates are lower; test your tap before programming a softener."}, "springfield": {"name": "Springfield", "value": 10.5, "range": "7–14", "note": "Approximate planning range for Springfield-area water. City Water, Light & Power treats Lake Springfield surface water; hardness can vary seasonally."}, "decatur": {"name": "Decatur", "value": 10.3, "range": "7–13.5", "note": "Approximate planning range for Decatur-area water. The city treats Lake Decatur surface water; confirm with a current test."}, "rockford": {"name": "Rockford", "value": 21.8, "range": "19.3–24.1", "note": "City of Rockford 2024 water quality report: 373 mg/L, with a range of 330–412 mg/L. Converted using 17.1 mg/L per grain per gallon."}, "chicago": {"name": "Chicago", "value": 8.2, "range": "about 8.2", "note": "Approximate Lake Michigan supply hardness, based on about 140 mg/L. Many Chicago-area homes may not need a whole-house softener; test first."}, "bement": {"name": "Bement / Piatt County private wells", "value": 19, "range": "18–20+", "note": "Approximate planning range for private wells around Bement and Monticello. This is not a measurement of Bement municipal water. Test private wells for iron and manganese too."}}};

(function(){
"use strict";
const $=id=>document.getElementById(id);
const form=$("calc-form");
if(!form) return;
const cfg=window.CALC_CONFIG;
const n=(v,d=1)=>Number.isFinite(v)?v.toLocaleString("en-US",{maximumFractionDigits:d,minimumFractionDigits:0}):"—";
const money=v=>v.toLocaleString("en-US",{style:"currency",currency:"USD"});
const esc=s=>String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
function set(id,v){const el=$(id);if(el)el.value=String(v);}
function read(){
 const v={},errors=[];
 form.querySelectorAll("[data-input]").forEach(el=>{
   el.removeAttribute("aria-invalid");
   if(el.type==="checkbox"){v[el.id]=el.checked;return;}
   if(el.type!=="number"){v[el.id]=el.value;return;}
   const inactive=el.closest("[data-active]")?.getAttribute("data-active")==="false";
   const x=el.value.trim()===""?NaN:Number(el.value);
   const min=el.min===""?-Infinity:Number(el.min),max=el.max===""?Infinity:Number(el.max);
   let bad=!Number.isFinite(x)||x<min||x>max;
   if(!bad&&el.dataset.integer==="true"&&!Number.isInteger(x))bad=true;
   if(bad&&!inactive){
      const label=form.querySelector('label[for="'+el.id+'"]');
      errors.push((label?label.textContent.trim():el.id)+" must be "+(el.dataset.integer==="true"?"a whole number ":"a number ")+"from "+min+" to "+max+".");
      el.setAttribute("aria-invalid","true");
   }
   v[el.id]=x;
 });
 return {v,errors};
}
function table(headers,rows,selected=-1){
 return '<div class="table-wrap"><table><thead><tr>'+headers.map(h=>'<th scope="col">'+esc(h)+'</th>').join("")+'</tr></thead><tbody>'+
 rows.map((r,i)=>'<tr'+(i===selected?' class="selected"':'')+'>'+r.map(c=>'<td>'+esc(c)+'</td>').join("")+'</tr>').join("")+'</tbody></table></div>';
}
function render(){
 if(window.syncVisibility)window.syncVisibility();
 const {v,errors}=read();
 if(!errors.length&&window.extraValidate)errors.push(...window.extraValidate(v));
 const err=$("errors");
 if(errors.length){
   err.hidden=false;err.innerHTML="<strong>Check your inputs</strong><ul>"+errors.map(e=>"<li>"+esc(e)+"</li>").join("")+"</ul>";
   $("result-body").hidden=true;window.lastResult=null;return;
 }
 err.hidden=true;err.innerHTML="";
 const r=window.calculate(v);
 window.lastResult=r;
 $("result-body").hidden=false;
 $("result-label").textContent=r.label;
 $("result-big").textContent=r.big;
 $("result-sub").textContent=r.sub;
 $("metrics").innerHTML=r.metrics.map(m=>'<div class="metric"><dt>'+esc(m[0])+'</dt><dd>'+esc(m[1])+'</dd></div>').join("");
 $("notices").innerHTML=(r.notices||[]).map(t=>'<p class="notice">'+esc(t)+'</p>').join("");
 $("comparison").innerHTML=r.comparisons||"";
}
window.startCalc=function(){
 form.addEventListener("input",e=>{if(window.onChange)window.onChange(e.target.id,e.type);render();});
 form.addEventListener("change",e=>{render();});
 form.addEventListener("submit",e=>{e.preventDefault();render();});
 form.addEventListener("reset",()=>setTimeout(()=>{if(window.onReset)window.onReset();render();},0));
 $("print")?.addEventListener("click",()=>window.print());
 render();
};
Object.assign(window,{ui:{$,set,n,money,esc,table,render,cfg}});
})();


(function(){
const {$,set,n,money,table}=ui, cfg=ui.cfg;
window.syncVisibility=()=>{
 const direct=$("usage").value==="direct";
 $("daily").closest(".field").hidden=!direct;
 $("perPerson").closest(".field").hidden=direct;
 $("daily").closest(".field").setAttribute("data-active",String(direct));
 $("perPerson").closest(".field").setAttribute("data-active",String(!direct));
 const c=cfg.cities[$("city").value];
 $("preset-note").textContent=c?c.note+" Planning range: "+c.range+" GPG.":"Using your custom hardness test. Sample untreated water from before the softener.";
};
window.onChange=(id)=>{
 if(id==="city"&&cfg.cities[$("city").value])set("hardness",cfg.cities[$("city").value].value);
 if(id==="hardness")set("city","custom");
 if(id==="usage"&&$("usage").value==="direct")set("daily",Math.round(Number($("people").value)*Number($("perPerson").value))||0);
};
window.calculate=v=>{
 const gpd=v.usage==="direct"?v.daily:v.people*v.perPerson;
 const compensated=v.hardness+(v.iron+v.manganese)*Number(v.factor);
 const dailyGrains=gpd*compensated;
 const settings={efficient:{fraction:.625,lb:6},balanced:{fraction:.75,lb:8},maximum:{fraction:1,lb:15}};
 const s=settings[v.saltMode];
 const required=dailyGrains*v.target/(1-v.reserve/100);
 const sizes=[32000,48000,64000];
 const rows=sizes.map(size=>{
   const capacity=size*s.fraction, usable=capacity*(1-v.reserve/100);
   const saltPer=s.lb*(size/32000)*(v.regenerant==="kcl"?1.15:1);
   let days=dailyGrains>0?Math.min(usable/dailyGrains,v.maxDays):Infinity;
   const annualCycles=dailyGrains>0?365/days:0;
   const annualLb=annualCycles*saltPer;
   const bags=annualLb/v.bag;
   const whole=Math.ceil(bags-1e-9);
   return {size,capacity,usable,saltPer,days,annualCycles,annualLb,bags,whole,cost:annualLb/v.bag*v.price,purchaseCost:whole*v.price,gallons:compensated>0?usable/compensated:Infinity};
 });
 const suitable=rows.find(r=>r.capacity+1e-8>=required);
 const chosen=v.size==="auto"?(suitable||rows[2]):rows.find(r=>r.size===Number(v.size));
 const notices=[];
 if(dailyGrains===0)notices.push("There is no calculated hardness load, so no regeneration or salt use is estimated.");
 else {
   if(v.size==="auto"&&!suitable)notices.push("Even a 64,000-grain softener cannot meet your desired interval at this salt setting. The figures below show the 64,000-grain unit regenerating more often. Consider a larger or twin-tank system, a different salt setting, or a shorter interval.");
   if(v.size!=="auto"&&chosen.capacity+1e-8<required)notices.push("Your selected size will regenerate sooner than your desired interval.");
   if(chosen.days<2)notices.push("Regeneration more often than every two days wastes salt and water. Consider a larger system.");
   if(chosen.capacity*(1-v.reserve/100)/dailyGrains>v.maxDays)notices.push("The maximum-day override triggers regeneration early. This estimate assumes a full salt dose for every cycle.");
 }
 if(v.iron>1||v.manganese>.3)notices.push("Iron above 1 ppm or manganese above 0.3 ppm can foul softener resin. Consider dedicated pretreatment and follow the manufacturer's limits.");
 if(compensated>0&&compensated<3)notices.push("This water is relatively soft. A whole-house softener may offer little benefit.");
 const noLoad=dailyGrains===0;
 return {
 label:noLoad?"Softening requirement":v.size==="auto"&&!suitable?"Larger system needed — showing":"Selected softener capacity",
 big:noLoad?"No salt needed":n(chosen.size,0)+" grain",
 sub:noLoad?"Enter a positive hardness and water use to estimate salt consumption.":n(chosen.capacity,0)+" grains delivered per regeneration at the selected salt setting.",
 metrics:[
 ["Compensated hardness",n(compensated,2)+" GPG"],
 ["Daily water use",n(gpd,0)+" gal"],
 ["Daily hardness load",n(dailyGrains,0)+" grains"],
 ["Regeneration interval",noLoad?"Not needed":"Every "+n(chosen.days,1)+" days"],
 ["Regenerations per year",n(chosen.annualCycles,1)],
 ["Salt per regeneration",noLoad?"0 lb":n(chosen.saltPer,2)+" lb"],
 ["Annual salt used",n(chosen.annualLb,1)+" lb"],
 ["Whole bags to buy per year",n(chosen.whole,0)+" bags"],
 ["Annual salt purchase cost",money(chosen.purchaseCost)],
 ["Cost of salt consumed",money(chosen.cost)]
 ],
 notices,
 comparisons:'<h3>Compare 32,000, 48,000 and 64,000 grain softeners</h3>'+table(["Size","Days / cycle","Bags / year","Annual cost"],rows.map(r=>[n(r.size/1000,0)+"k",noLoad?"—":n(r.days,1),n(r.whole,0),money(r.purchaseCost)]),noLoad?-1:rows.indexOf(chosen))+'<p class="hint">Annual purchase cost rounds up to whole bags. Cost of salt consumed includes only the salt actually used.</p>',
 data:{gpd,compensated,dailyGrains,required,chosen,rows,suitable:suitable?suitable.size:null}
 };
};
startCalc();
})();
