
'use strict';
const rates={l12:[20000,35000,'month'],l3:[45000,75000,'month'],architect:[8000,15000,'month'],vapt:[75000,180000,'assessment'],iso:[250000,500000,'project'],dpdp:[150000,350000,'project'],vciso:[50000,150000,'month']};
const service=document.getElementById('service'),quantity=document.getElementById('quantity'),duration=document.getElementById('duration'),estimate=document.getElementById('estimate'),basis=document.getElementById('basis');
const rupees=n=>'₹'+new Intl.NumberFormat('en-IN',{maximumFractionDigits:0}).format(n);
function update(){const q=Number(quantity.value),d=Number(duration.value),r=rates[service.value];if(!Number.isSafeInteger(q)||!Number.isSafeInteger(d)||q<1||q>100||d<1||d>120){estimate.textContent='Enter valid whole numbers';basis.textContent='Quantity 1–100; duration 1–120';return;}estimate.textContent=rupees(r[0]*q*d)+' – '+rupees(r[1]*q*d);basis.textContent=q+' '+(q===1?'unit':'units')+' × '+d+' '+r[2]+(d===1?'':'s');}
const durationLabel=document.querySelector('label[for="duration"]');
function updateLabels(){const unit=rates[service.value][2];durationLabel.textContent='Number of '+unit+'s';duration.setAttribute('aria-label','Number of '+unit+'s');update();}
for(const el of [quantity,duration])el.addEventListener('input',update);service.addEventListener('change',updateLabels);updateLabels();

