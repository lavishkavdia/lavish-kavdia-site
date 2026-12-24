
(function(){
  var f=document.getElementById('calc'); if(!f) return;
  var err=document.getElementById('c-err');
  f.addEventListener('submit',function(e){
    e.preventDefault();
    var sex=f.sex.value, age=+document.getElementById('c-age').value, h=+document.getElementById('c-h').value, w=+document.getElementById('c-w').value, act=+f.act.value;
    var bad = !(age>=14&&age<=80) ? 'Enter an age between 14 and 80.' : !(h>=120&&h<=230) ? 'Enter a height between 120 and 230 cm.' : !(w>=30&&w<=250) ? 'Enter a weight between 30 and 250 kg.' : '';
    err.textContent=bad; err.hidden=!bad; if(bad) return;
    var bmr=10*w+6.25*h-5*age+(sex==='m'?5:-161), m=Math.round(bmr*act), r=function(n){return Math.round(n/10)*10;};
    var set=function(i,t){document.getElementById(i).textContent=t;};
    set('r-m',m.toLocaleString('en-IN')); set('r-bmr',Math.round(bmr)+' kcal');
    set('r-cut',r(m*0.8)+' kcal'); set('r-bulk',r(m*1.1)+' kcal');
    set('r-p',Math.round(w*1.6)+' to '+Math.round(w*2.2)+' g');
    var res=document.getElementById('c-res'); res.hidden=false; res.scrollIntoView({block:'start'});
    try{localStorage.setItem('lk_calc',JSON.stringify({sex:sex,age:age,height:h,weight:w,act:act}));}catch(x){}
    document.dispatchEvent(new CustomEvent('lk:calc',{detail:{sex:sex,age:age,height:h,weight:w,act:act}}));
  });
})();
