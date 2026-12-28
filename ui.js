const $=s=>document.querySelector(s);
const UI={
page(html){$('#app').innerHTML=html;$('#app').hidden=false;$('#game').hidden=true;scrollTo(0,0)},
modal(html){$('#modal').innerHTML=`<div class="box">${html}</div>`;$('#modal').hidden=false},
close(){$('#modal').hidden=true}};
