(function(){
"use strict";
var API="/.netlify/functions/";
var state={config:null,quote:null,bookingId:null,paypalRendered:false};
var TXT={
 en:{
  eyebrow:"Direct booking",title:"Reserve your apartment securely",lead:"Check availability, enter your details and pay securely through PayPal or NLB Banka.",
  p1:"Dates",p2:"Details",p3:"Payment",datesTitle:"Choose your stay",datesIntro:"Select arrival and departure dates to see the exact total.",
  checkIn:"Check-in",checkOut:"Check-out",guests:"Guests",guest1:"1 guest",guestsN:"{n} guests",check:"Check availability",checking:"Checking…",
  available:"The apartment is available for these dates.",unavailable:"Those dates are not available. Please choose different dates.",apiError:"The booking service could not be reached. Please try again.",
  detailsTitle:"Guest details",detailsIntro:"These details will be used for your reservation confirmation.",fullName:"Full name",email:"Email address",phone:"Phone / WhatsApp",country:"Country",notes:"Special requests (optional)",
  fullNamePh:"e.g. Filip Alchevski",emailPh:"you@example.com",phonePh:"+389…",countryPh:"North Macedonia",notesPh:"Arrival time, baby cot, or anything else we should know",continuePay:"Continue to payment",back:"Back",
  required:"This field is required.",emailInvalid:"Enter a valid email address.",terms:"I accept the booking, cancellation and privacy terms.",termsErr:"You must accept the terms to continue.",
  paymentTitle:"Choose payment method",paymentIntro:"Your dates are held while you complete payment.",paypalDesc:"Pay securely with your PayPal account or an eligible card.",nlbDesc:"Pay by bank card through NLB Banka’s secure hosted payment page.",live:"Live",demo:"Test mode",payNow:"Pay now",creating:"Preparing payment…",
  summary:"Your stay",apartment:"Entire two-bedroom apartment",dates:"Dates",nights:"Nights",nightly:"Nightly rate",cleaning:"Cleaning fee",total:"Total",notSelected:"Select dates to calculate",included:"Includes complimentary Sky Wellness access and 10% off massages.",
  successTitle:"Reservation confirmed",successText:"Your payment was accepted and the selected dates are now reserved.",reference:"Booking reference",newBooking:"Make another booking",paymentFailed:"Payment was not completed. Your dates will be released automatically.",
  secure:"Card details are processed by the selected payment provider and are never stored on this website.",night:"night",nightsWord:"nights"
 },
 mk:{
  eyebrow:"Директна резервација",title:"Резервирајте го апартманот безбедно",lead:"Проверете достапност, внесете податоци и платете безбедно преку PayPal или НЛБ Банка.",
  p1:"Термин",p2:"Податоци",p3:"Плаќање",datesTitle:"Изберете термин",datesIntro:"Изберете датум на пристигнување и заминување за точна пресметка.",
  checkIn:"Пристигнување",checkOut:"Заминување",guests:"Гости",guest1:"1 гостин",guestsN:"{n} гости",check:"Провери достапност",checking:"Проверуваме…",
  available:"Апартманот е слободен за избраниот термин.",unavailable:"Терминот не е слободен. Изберете други датуми.",apiError:"Системот за резервации моментално не е достапен. Обидете се повторно.",
  detailsTitle:"Податоци за гостин",detailsIntro:"Овие податоци ќе бидат употребени за потврдата на резервацијата.",fullName:"Име и презиме",email:"Е-пошта",phone:"Телефон / WhatsApp",country:"Држава",notes:"Посебно барање (незадолжително)",
  fullNamePh:"пр. Филип Алчевски",emailPh:"you@example.com",phonePh:"+389…",countryPh:"Северна Македонија",notesPh:"Време на пристигнување, бебешко креветче или друго барање",continuePay:"Продолжи кон плаќање",back:"Назад",
  required:"Полето е задолжително.",emailInvalid:"Внесете валидна е-пошта.",terms:"Ги прифаќам условите за резервација, откажување и приватност.",termsErr:"Мора да ги прифатите условите.",
  paymentTitle:"Изберете начин на плаќање",paymentIntro:"Терминот е привремено задржан додека го завршите плаќањето.",paypalDesc:"Платете безбедно со PayPal сметка или соодветна картичка.",nlbDesc:"Платете со картичка преку безбедната платежна страница на НЛБ Банка.",live:"Активно",demo:"Тест режим",payNow:"Плати сега",creating:"Подготвуваме плаќање…",
  summary:"Вашиот престој",apartment:"Цел приватен апартман со две спални",dates:"Термин",nights:"Ноќевања",nightly:"Цена по ноќ",cleaning:"Чистење",total:"Вкупно",notSelected:"Изберете термин за пресметка",included:"Вклучува бесплатен пристап до Sky Wellness и 10% попуст на масажи.",
  successTitle:"Резервацијата е потврдена",successText:"Плаќањето е прифатено и избраниот термин е резервиран.",reference:"Број на резервација",newBooking:"Нова резервација",paymentFailed:"Плаќањето не беше завршено. Терминот автоматски ќе биде ослободен.",
  secure:"Податоците од картичката ги обработува избраниот payment provider и никогаш не се чуваат на овој сајт.",night:"ноќ",nightsWord:"ноќи"
 }
};
function lang(){return document.documentElement.lang==="mk"?"mk":"en";}
function t(k){return (TXT[lang()]||TXT.en)[k]||k;}
function qs(s,r){return (r||document).querySelector(s);}
function qsa(s,r){return Array.prototype.slice.call((r||document).querySelectorAll(s));}
function money(v){var c=(state.config&&state.config.currency)||"EUR";try{return new Intl.NumberFormat(lang()==="mk"?"mk-MK":"en-GB",{style:"currency",currency:c}).format(v);}catch(e){return v.toFixed(2)+" "+c;}}
function nights(a,b){return Math.round((new Date(b+"T12:00:00")-new Date(a+"T12:00:00"))/86400000);}
function fmtDate(d){if(!d)return"—";return new Intl.DateTimeFormat(lang()==="mk"?"mk-MK":"en-GB",{day:"numeric",month:"short",year:"numeric"}).format(new Date(d+"T12:00:00"));}
async function api(name,opts){
 var res=await fetch(API+name,Object.assign({headers:{"Content-Type":"application/json"}},opts||{}));
 var data={};try{data=await res.json();}catch(e){}
 if(!res.ok){var err=new Error(data.error||t("apiError"));err.status=res.status;err.data=data;throw err;}return data;
}
function setStep(n){
 qsa(".booking-progress-item").forEach(function(el,i){el.classList.toggle("is-active",i===n-1);el.classList.toggle("is-complete",i<n-1);});
 qsa(".booking-step").forEach(function(el){el.hidden=Number(el.dataset.step)!==n;});
}
function status(msg,type){var el=qs("#bookingStatus");el.textContent=msg;el.className="booking-status is-visible is-"+(type||"info");}
function clearStatus(){var el=qs("#bookingStatus");el.className="booking-status";el.textContent="";}
function setLoading(btn,on,labelKey){if(!btn)return;btn.disabled=on;btn.classList.toggle("is-loading",on);var l=qs(".booking-btn-label",btn);if(l)l.textContent=on?t(labelKey||"creating"):t(btn.dataset.label||"payNow");}
function translate(){
 qsa("[data-bk]").forEach(function(el){var key=el.dataset.bk;if(TXT[lang()][key]!=null)el.textContent=t(key);});
 qsa("[data-bk-ph]").forEach(function(el){el.placeholder=t(el.dataset.bkPh);});
 qsa("#bookingGuests option").forEach(function(o){var n=Number(o.value);o.textContent=n===1?t("guest1"):t("guestsN").replace("{n}",n);});
 renderSummary();renderPaymentBadges();
}
function renderPaymentBadges(){if(!state.config)return;var pp=qs("#paypalBadge"),nlb=qs("#nlbBadge");if(pp){pp.textContent=state.config.paypal.mode==="live"?t("live"):t("demo");pp.classList.toggle("demo",state.config.paypal.mode!=="live");}if(nlb){nlb.textContent=state.config.nlb.mode==="live"?t("live"):t("demo");nlb.classList.toggle("demo",state.config.nlb.mode!=="live");}}
function renderSummary(){
 var empty=qs("#summaryEmpty"),data=qs("#summaryData");
 if(!state.quote){if(empty)empty.hidden=false;if(data)data.hidden=true;return;}
 empty.hidden=true;data.hidden=false;
 qs("#summaryDates").textContent=fmtDate(state.quote.checkIn)+" — "+fmtDate(state.quote.checkOut);
 qs("#summaryNights").textContent=state.quote.nights+" "+(state.quote.nights===1?t("night"):t("nightsWord"));
 qs("#summaryRate").textContent=money(state.quote.nightlyRate);
 qs("#summaryCleaning").textContent=money(state.quote.cleaningFee);
 qs("#summaryTotal").textContent=money(state.quote.total);
}
function minDates(){
 var ci=qs("#bookingCheckIn"),co=qs("#bookingCheckOut");var now=new Date();now.setHours(12,0,0,0);var iso=now.toISOString().slice(0,10);ci.min=iso;co.min=iso;
 ci.addEventListener("change",function(){if(!ci.value)return;var d=new Date(ci.value+"T12:00:00");d.setDate(d.getDate()+1);co.min=d.toISOString().slice(0,10);if(!co.value||co.value<=ci.value)co.value=co.min;});
}
function validateDetails(){var ok=true;[["#guestName","required"],["#guestEmail","required"],["#guestPhone","required"]].forEach(function(x){var el=qs(x[0]),err=el.parentElement.querySelector(".booking-error");if(!el.value.trim()){el.setAttribute("aria-invalid","true");err.textContent=t(x[1]);ok=false;}else{el.removeAttribute("aria-invalid");err.textContent="";}});var email=qs("#guestEmail"),ee=email.parentElement.querySelector(".booking-error");if(email.value&&!/^\S+@\S+\.\S+$/.test(email.value)){email.setAttribute("aria-invalid","true");ee.textContent=t("emailInvalid");ok=false;}var terms=qs("#bookingTerms"),te=qs("#termsError");if(!terms.checked){te.textContent=t("termsErr");ok=false;}else te.textContent="";return ok;}
async function loadConfig(){try{state.config=await api("booking-config");renderPaymentBadges();}catch(e){state.config={currency:"EUR",paypal:{mode:"demo"},nlb:{mode:"demo"}};status(t("apiError"),"error");}}
function bookingPayload(method){return{checkIn:state.quote.checkIn,checkOut:state.quote.checkOut,guests:Number(qs("#bookingGuests").value),fullName:qs("#guestName").value.trim(),email:qs("#guestEmail").value.trim(),phone:qs("#guestPhone").value.trim(),country:qs("#guestCountry").value.trim(),notes:qs("#guestNotes").value.trim(),paymentMethod:method,language:lang()};}
async function ensureBooking(method){if(state.bookingId)return state.bookingId;var data=await api("create-booking",{method:"POST",body:JSON.stringify(bookingPayload(method))});state.bookingId=data.booking.id;state.quote=data.booking.quote||state.quote;return state.bookingId;}
async function demoConfirm(provider){var out=await api("demo-confirm",{method:"POST",body:JSON.stringify({bookingId:state.bookingId,provider:provider})});showSuccess(out.booking.id);}
function showSuccess(id){setStep(4);qsa(".booking-progress-item").forEach(function(el){el.classList.remove("is-active");el.classList.add("is-complete");});qsa(".booking-step").forEach(function(el){el.hidden=true;});var s=qs("#bookingSuccess");s.hidden=false;qs("#bookingReference").textContent=id;renderSummary();s.scrollIntoView({behavior:"smooth",block:"center"});}
function loadPayPalSdk(){return new Promise(function(resolve,reject){if(window.paypal)return resolve();var old=qs("#paypal-sdk");if(old){old.addEventListener("load",resolve,{once:true});return;}var s=document.createElement("script");s.id="paypal-sdk";s.src="https://www.paypal.com/sdk/js?client-id="+encodeURIComponent(state.config.paypal.clientId)+"&currency="+encodeURIComponent(state.config.currency)+"&intent=capture&components=buttons";s.onload=resolve;s.onerror=reject;document.head.appendChild(s);});}
async function renderPayPal(){
 var wrap=qs("#paypal-button-container");wrap.innerHTML="";
 if(state.config.paypal.mode!=="live"&&state.config.paypal.mode!=="sandbox"){
  var b=document.createElement("button");b.className="btn btn-gold";b.type="button";b.innerHTML='<span class="booking-btn-label">'+t("payNow")+' — PayPal Demo</span><span class="booking-loader"></span>';b.addEventListener("click",async function(){try{setLoading(b,true);await demoConfirm("paypal");}catch(e){status(e.message,"error");setLoading(b,false);}});wrap.appendChild(b);return;
 }
 try{await loadPayPalSdk();window.paypal.Buttons({style:{layout:"vertical",shape:"pill",label:"paypal"},createOrder:async function(){var id=await ensureBooking("paypal");var x=await api("paypal-create-order",{method:"POST",body:JSON.stringify({bookingId:id})});return x.orderId;},onApprove:async function(data){var x=await api("paypal-capture-order",{method:"POST",body:JSON.stringify({bookingId:state.bookingId,orderId:data.orderID})});showSuccess(x.booking.id);},onCancel:function(){status(t("paymentFailed"),"error");},onError:function(){status(t("apiError"),"error");}}).render("#paypal-button-container");}catch(e){status(e.message||t("apiError"),"error");}
}
async function startNlb(btn){try{setLoading(btn,true);var id=await ensureBooking("nlb");var x=await api("nlb-init",{method:"POST",body:JSON.stringify({bookingId:id})});if(x.redirectUrl){window.location.assign(x.redirectUrl);return;}if(x.action&&x.fields){var f=document.createElement("form");f.method=x.method||"POST";f.action=x.action;Object.keys(x.fields).forEach(function(k){var i=document.createElement("input");i.type="hidden";i.name=k;i.value=x.fields[k];f.appendChild(i);});document.body.appendChild(f);f.submit();return;}throw new Error(t("apiError"));}catch(e){status(e.message,"error");setLoading(btn,false);}}
function bind(){
 minDates();
 qs("#availabilityForm").addEventListener("submit",async function(e){e.preventDefault();clearStatus();var ci=qs("#bookingCheckIn").value,co=qs("#bookingCheckOut").value,btn=qs("#checkAvailabilityBtn");if(!ci||!co||co<=ci){status(t("unavailable"),"error");return;}try{setLoading(btn,true,"checking");var x=await api("availability?checkIn="+encodeURIComponent(ci)+"&checkOut="+encodeURIComponent(co)+"&guests="+encodeURIComponent(qs("#bookingGuests").value),{headers:{}});if(!x.available){status(t("unavailable"),"error");return;}state.quote=x.quote;state.bookingId=null;renderSummary();status(t("available"),"success");setTimeout(function(){clearStatus();setStep(2);},550);}catch(err){status(err.status===409?t("unavailable"):err.message,"error");}finally{setLoading(btn,false);}});
 qs("#detailsBack").addEventListener("click",function(){setStep(1);});
 qs("#detailsForm").addEventListener("submit",function(e){e.preventDefault();if(!validateDetails())return;setStep(3);renderPayPal();});
 qs("#paymentBack").addEventListener("click",function(){setStep(2);});
 qsa('input[name="paymentMethod"]').forEach(function(r){r.addEventListener("change",function(){qs("#paypalArea").hidden=r.value!=="paypal"||!r.checked;qs("#nlbArea").hidden=r.value!=="nlb"||!r.checked;if(r.checked&&r.value==="paypal")renderPayPal();});});
 qs("#nlbPayBtn").addEventListener("click",function(){startNlb(this);});
 qs("#newBookingBtn").addEventListener("click",function(){window.location.href="#booking";window.location.reload();});
 qsa("#detailsForm input").forEach(function(el){el.addEventListener("input",function(){el.removeAttribute("aria-invalid");var er=el.parentElement.querySelector(".booking-error");if(er)er.textContent="";});});
}
async function init(){if(!qs("#directBooking"))return;translate();bind();await loadConfig();var mo=new MutationObserver(translate);mo.observe(document.documentElement,{attributes:true,attributeFilter:["lang"]});var p=new URLSearchParams(location.search);if(p.get("bookingConfirmed")){var id=p.get("bookingConfirmed");showSuccess(id);}}
document.addEventListener("DOMContentLoaded",init);
})();
