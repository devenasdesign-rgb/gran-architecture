const $=q=>document.querySelector(q), all=q=>[...document.querySelectorAll(q)]
const menu=$('#menu'),nav=$('nav'),dialog=$('dialog')
function toggle(on){nav.classList.toggle('open',on);menu.setAttribute('aria-expanded',on);menu.textContent=on?'Закрыть ×':'Меню ☰'}
menu.onclick=()=>toggle(!nav.classList.contains('open'))
nav.onclick=()=>toggle(false)
document.addEventListener('keydown',e=>{if(e.key==='Escape')toggle(false)})
function show(html){$('#modal').innerHTML=html;dialog.showModal();dialog.scrollTop=0}
$('#close').onclick=()=>dialog.close()
dialog.onclick=e=>{if(e.target.closest('a')) dialog.close()}
const projects=[
['Сосны','227d','Одноэтажный дом с тремя спальнями, кухней-гостиной и крытой террасой.',128,1,3,2,'8 400 000',[0]],
['Горизонт','1aac','Одноэтажный дом с плоской кровлей, панорамным остеклением и мастер-спальней с собственной гардеробной.',176,1,3,2,'11 800 000',[1]],
['Склон','c092','Двухэтажный дом со вторым светом, рабочим кабинетом и отдельной гостевой спальней.',218,2,4,3,'15 600 000',[2,3]],
['Тишина','ff54','Барнхаус с высокими потолками, панорамными окнами и выходом на террасу из гостиной.',96,1,2,1,'8 000 000',[4]]]
let filter=0,selected=0
function catalog(){
const items=projects.map((_,i)=>i).filter(i=>!filter||(filter===3?i===3:projects[i][4]===filter))
if(!items.includes(selected))selected=items[0]
const [name,photo,desc,area,floors,rooms,baths,price,plans]=projects[selected]
const spec=[area+' м²',floors===1?'1 этаж':'2 этажа',rooms+' спальни',baths===1?'1 санузел':baths+' санузла']
all('[data-filter]').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.filter===filter))
$('#catalog').innerHTML=`<article class="project" style="--photo:url(assets/${photo}.webp)"><h3>${name}</h3><p>${desc}</p><div class="spec">${spec.map(v=>'<span>'+v+'</span>').join('')}</div><div class="actions"><strong>от ${price} ₽</strong><button class="btn" id="view">Смотреть проект ↗</button></div></article>`+items.filter(i=>i!==selected).map(i=>`<button aria-label="${projects[i][0]}" class="preview" data-item="${i}" style="--photo:url(assets/${projects[i][1]}.webp)">0${i+1}</button>`).join('')
all('[data-item]').forEach(b=>b.onclick=()=>{selected=+b.dataset.item;catalog();$('#catalog').scrollIntoView()})
$('#view').onclick=()=>show(`<h2>${name}</h2><p>${desc}</p><b>${spec.join(' · ')}</b>${plans.map((p,j)=>'<img src="assets/plan'+p+'.png" alt="План этажа '+(j+1)+'">').join('')}<p>Тёплый контур от ${price} ₽</p><a class="btn" href="#contact">Обсудить проект ↗</a>`)
}
all('[data-filter]').forEach(b=>b.onclick=()=>{filter=+b.dataset.filter;catalog()})
catalog()
const cases=[['Одноэтажный дом в Истре',184,'istra'],['Двухэтажный дом в Одинцове',216,'7519'],['Одноэтажный дом в Дмитрове',142,'2d20'],['Дом на Новой Риге',264,'0346']]
function renderCase(i){
const [name,area,image]=cases[i]
$('#case').style.setProperty('--photo','url(assets/'+image+'.webp)')
$('#case').innerHTML=i?`<article style="align-self:end"><h3>${name}</h3><p>Площадь дома ${area} м²</p><br><a href="#contact">Записаться на просмотр ↗</a></article>`:`<article><h3>${name}</h3><b>Задача</b>Спроектировать дом для семьи с двумя детьми, сохранить существующие сосны на участке и разделить гостевую и приватную зоны.<b>Решение</b>Разместили родительскую спальню и детские в отдельном крыле дома. Объединили кухню и гостиную в пространство площадью 48 м² с выходом на террасу. Скорректировали расположение дома с учётом существующих деревьев.</article><aside><span>Истринский район</span><span>Площадь дома 184 м² </span><span>Участок 15 соток</span><span>Газобетон</span><span>9 месяцев</span><span>Под ключ</span><div>Итоговая стоимость<strong>18 600 000 ₽</strong></div></aside>`
all('#tabs button').forEach((b,j)=>b.classList.toggle('active',i===j))
}
cases.forEach(([name,area],i)=>{let b=document.createElement('button');b.innerHTML=name+'<br>'+area+' м²';b.onclick=()=>renderCase(i);$('#tabs').append(b)})
renderCase(0)
const questions=[
['Планы на дом','Как часто вы планируете жить в доме?','Круглый год','По выходным и праздникам','Только летом','Пока не знаю'],
['Участок','У вас есть земельный участок?','Да, участок приобретён','В процессе покупки','Пока выбираю участок'],
['Площадь','Какую площадь дома вы планируете?'],
['Этажность','Сколько этажей будет в доме?','Один этаж','Два этажа','Один этаж с мансардой','Нужна консультация'],
['Отделка','Выберите комплектацию','Тёплый контур','Предчистовая отделка','Под ключ'],
['Сроки','Когда планируете начать строительство?','В ближайшие 3 месяца','В течение полугода','В течение года','Пока сравниваю предложения']]
let step=0,answers=[0,0,128,0,0,0]
const quiz=$('#quiz')
function renderQuiz(){
const q=questions[step],a=answers[step]
let body
if(q)body='<h3>'+q[1]+'</h3>'+(step===2?`<label>Площадь в м² <input type="number" min="1" max="5000" required id="area" value="${a}"></label>`:q.slice(2).map((v,i)=>`<button class="choice" aria-pressed="${a===i}" data-index="${i}">${a===i?'●':'○'}　 ${v}</button>`).join(''))
else {
const total=Math.round(answers[2]*[8400000,11200000,13300000][answers[4]]/128/1000)*1000
body=`<h2>от ${total.toLocaleString('ru-RU')} ₽</h2><b>${answers[2]} м² · ${questions[4][answers[4]+2]}</b><p>Демонстрационная оценка по площади и комплектации на основе цен дома «Сосны» 128 м². Этажность, участок, сроки и режим проживания уточняются при подготовке сметы.</p><a class="btn" href="#contact">Обсудить расчёт ↗</a>`
}
quiz.innerHTML=`<aside><span>${q?'Шаг '+(step+1)+' из 6':'Предварительный расчёт'}</span><progress max="6" value="${Math.min(6,step+1)}"></progress><h3>${q?q[0]:'Стоимость дома'}</h3><p>Без регистрации и номера телефона</p></aside><div>${body}<div class="actions"><button id="back" ${step?'':'hidden'}>← Назад</button><button class="btn" id="next">${!q?'Начать заново':step===5?'Рассчитать →':'Далее　→'}</button></div></div>`
all('.choice').forEach(b=>b.onclick=()=>{answers[step]=+b.dataset.index;renderQuiz();all('.choice')[answers[step]].focus({preventScroll:true})})
$('#back').onclick=()=>{step--;renderQuiz()}
$('#next').onclick=()=>{if(step===2){if(!$('#area').reportValidity())return;answers[2]=+$('#area').value}if(!q){step=0;answers=[0,0,128,0,0,0]}else step++;renderQuiz()}
}
renderQuiz()
const docs=['В проекте представлены примеры планировок. Регистрационные документы компании в демоверсии отсутствуют.','В договоре согласуют проект, состав работ, смету, этапы оплаты, сроки и гарантийные условия. Здесь показан концепт сайта без действующего договора.','У формы нет сервера для приёма данных. Введённые контакты и вложения остаются в браузере. Сайт размещён на GitHub Pages.','Отправка данных отключена. Для проверки интерфейса используйте вымышленные контакты.','ГРАНЬ — демонстрационный проект. Все реквизиты и контакты условные.']
all('[data-doc]').forEach(b=>b.onclick=()=>show('<h3>'+b.textContent.replace('↗','')+'</h3><p>'+docs[b.dataset.doc]+'</p>'))
$('.file input').onchange=e=>$('.file span').textContent=e.target.files[0]?.name||'＋ Прикрепить файл'
$('form').onsubmit=e=>{e.preventDefault();show('<h3>Демонстрация формы</h3><p>Поля заполнены. Заявка и файлы никуда не отправлены.</p>')}

const diagram=$('.diagram'),lines=document.createElementNS('http://www.w3.org/2000/svg','svg')
lines.setAttribute('aria-hidden','true')
diagram.append(lines)
function draw(){
 if(innerWidth<1051)return
 const bounds=diagram.getBoundingClientRect()
 lines.innerHTML=all('.house a').map((a,i)=>{
 const b=a.getBoundingClientRect(),target=$(a.hash+' b').getBoundingClientRect()
 const x=b.left+b.width/2-bounds.left,y=b.top+b.height/2-bounds.top
 const X=(i===3||i===0?target.left-12:target.right+12)-bounds.left,Y=target.top+target.height/2-bounds.top
 const elbow=x+Math.sign(X-x)*Math.min(Math.abs(Y-y),Math.abs(X-x)-6)
 return '<polyline points="'+X+','+Y+' '+elbow+','+Y+' '+x+','+y+'" stroke="#f7f9e1" stroke-width="1.5" stroke-dasharray="5 4" fill="none"/>'
 }).join('')
}
new ResizeObserver(draw).observe(diagram)
document.fonts.ready.then(draw)
window.addEventListener('resize',draw)
