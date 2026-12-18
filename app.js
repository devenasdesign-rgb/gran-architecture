const $=q=>document.querySelector(q), all=q=>[...document.querySelectorAll(q)]
const menu=$('#menu'),nav=$('nav'),dialog=$('dialog')
const header=$('header')
function updateHeader(){header.classList.toggle('scrolled',window.scrollY>4)}
window.addEventListener('scroll',updateHeader,{passive:true})
updateHeader()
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
const gallery=[
 ['227d','1965','0b85','c2f1'],
 ['1aac','e33f','e14f','2d20'],
 ['c092','6088','d050','7519'],
 ['ff54','a832','9002','0346']
]
const captions=['Фасад','Терраса','Гостиная','Вечерний фасад']
const reduce=matchMedia('(prefers-reduced-motion: reduce)')
const phone=matchMedia('(max-width: 800px)')
const catalog=$('#catalog')
let filter=0,selected=0
function features(i){
 const [,,,area,floors,rooms,baths]=projects[i]
 return [area+' м²',floors===1?'1 этаж':'2 этажа',rooms+' спальни',baths===1?'1 санузел':baths+' санузла']
}
projects.forEach(([name,photo,desc,,,,,price],i)=>{
 const card=document.createElement('article')
 card.className='home-card'
 card.innerHTML=`<img class="cover" loading="lazy" src="assets/${photo}.webp" alt="">
 <button aria-controls="info-${i}" aria-label="Раскрыть проект ${name}" class="preview" data-item="${i}">0${i+1}</button>
 <div class="info" id="info-${i}"><h3>${name}</h3><p>${desc}</p>
 <div class="spec">${features(i).map(v=>'<span>'+v+'</span>').join('')}</div>
 <div class="actions"><strong>от ${price} ₽</strong><button class="btn view">Смотреть проект ↗</button></div></div>`
 catalog.append(card)
 card.querySelector('.preview').onclick=()=>{
   const before=catalog.getBoundingClientRect().top
   selected=i
   updateCards()
   if(phone.matches){
     const top=before+i*132
     if(top<header.offsetHeight||top+430>innerHeight)window.scrollBy({top:top-header.offsetHeight-20,behavior:reduce.matches?'instant':'smooth'})
   }
 }
 card.querySelector('.view').onclick=()=>openProject(i)
})
function updateCards(){
 const visible=projects.map((_,i)=>!filter||(filter===3?i===3:projects[i][4]===filter))
 if(!visible[selected])selected=visible.indexOf(true)
 all('[data-filter]').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.filter===filter))
 all('.home-card').forEach((el,i)=>{
   const open=selected===i
   el.hidden=!visible[i]
   el.classList.toggle('expanded',open)
   const btn=el.querySelector('.preview')
   btn.setAttribute('aria-expanded',open)
   btn.tabIndex=open?-1:0
   el.querySelector('.info').inert=!open
   if(open&&document.activeElement===btn)el.querySelector('.view').focus({preventScroll:true})
 })
}
all('[data-filter]').forEach(b=>b.onclick=()=>{filter=+b.dataset.filter;updateCards()})
updateCards()
function openProject(i){
 const [name,,,area,,,,price,plans]=projects[i]
 const slides=gallery[i].map((code,k)=>[code+'.webp',captions[k]]).concat(plans.map((p,j)=>['plan'+p+'.png',plans.length>1?'План этажа '+(j+1):'Планировка']))
 show(`<div class="project-modal"><small>Проект 0${i+1}　 /　 ${area} м²</small><h2>${name}</h2>
 <div class="photos">${slides.map(([src,title],k)=>`<img src="assets/${src}" alt="${title} — ${name}" class="${k>=4?'plan ':''}${k===0?'current':''}">`).join('')}
 <button class="prev" aria-label="Предыдущий кадр">←</button><button class="next" aria-label="Следующий кадр">→</button></div>
 <div class="strip">${slides.map(([src,title],k)=>`<button aria-label="${title}"><img src="assets/${src}" alt=""></button>`).join('')}</div>
 <div class="caption" aria-live="polite"></div><p>${projects[i][2]}</p><b>${features(i).join(' · ')}</b><p>Тёплый контур от ${price} ₽</p><a class="btn" href="#contact">Обсудить проект ↗</a></div>`)
 let pos=0,origin
 function select(n){
  pos=(n+slides.length)%slides.length
  all('.photos img').forEach((el,k)=>el.classList.toggle('current',k===pos))
  all('.strip button').forEach((el,k)=>el.setAttribute('aria-pressed',k===pos))
  $('.caption').textContent=slides[pos][1]+'　 /　0'+(pos+1)+' из 0'+slides.length
 }
 all('.strip button').forEach((b,k)=>b.onclick=()=>select(k))
 $('.prev').onclick=()=>select(pos-1)
 $('.next').onclick=()=>select(pos+1)
 dialog.onkeydown=e=>{if(['ArrowRight','ArrowLeft'].includes(e.key)){e.preventDefault();select(pos+(e.key==='ArrowRight'?1:-1))}}
 dialog.onclose=()=>{dialog.onkeydown=null}
 $('.photos').ontouchstart=e=>origin=e.touches[0]
 $('.photos').ontouchend=e=>{
  const dx=e.changedTouches[0].clientX-origin.clientX
  if(Math.abs(dx)>Math.max(45,Math.abs(e.changedTouches[0].clientY-origin.clientY)))select(pos+(dx<0?1:-1))
 }
 select(0)
}
dialog.addEventListener('click',e=>{
 if(e.target!==dialog)return
 const b=dialog.getBoundingClientRect()
 if(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom)dialog.close()
})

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
const title=q?q[0]:'Стоимость дома'
quiz.innerHTML=`<aside><span>${q?'Шаг '+(step+1)+' из 6':'Предварительный расчёт'}<span class="phone-title">　/　${title}</span></span><progress max="6" value="${Math.min(6,step+1)}"></progress><h3>${title}</h3>${q?'<p>'+(step===2?'Введите площадь':'Выберите один вариант')+'</p>':''}</aside><div>${body}</div><div class="actions"><span>Без регистрации и номера телефона</span><button id="back" ${step?'':'hidden'}>← Назад</button><button class="btn" id="next">${!q?'Начать заново':step===5?'Рассчитать →':'Далее　→'}</button></div>`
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
const markers=all('.house button')
const parts=all('.diagram article')
markers.forEach((marker,i)=>{
 marker.onclick=()=>{
  const opening=marker.getAttribute('aria-expanded')==='false'
  markers.forEach((button,j)=>{
   const selected=opening && i===j
   button.setAttribute('aria-expanded',String(selected))
   parts[j].classList.toggle('selected',selected)
   parts[j].querySelector('.material-copy').setAttribute('aria-hidden',String(!selected))
  })
 }
})
if(matchMedia('(max-width:1050px)').matches) markers[0].click()
function draw(){
 if(innerWidth<1051)return
 const bounds=diagram.getBoundingClientRect()
 lines.innerHTML=markers.map((a,i)=>{
 const b=a.getBoundingClientRect(),target=parts[i].querySelector('b').getBoundingClientRect()
 const x=b.left+b.width/2-bounds.left,y=b.top+b.height/2-bounds.top
 const X=(i===3||i===2||i===0?target.left-12:target.right+12)-bounds.left,Y=target.top+target.height/2-bounds.top
 const elbow=x+Math.sign(X-x)*Math.min(Math.abs(Y-y),Math.abs(X-x)-6)
 return '<polyline points="'+X+','+Y+' '+elbow+','+Y+' '+x+','+y+'" stroke="#f7f9e1" stroke-width="1.5" stroke-dasharray="5 4" fill="none"/>'
 }).join('')
}
new ResizeObserver(draw).observe(diagram)
document.fonts.ready.then(draw)
window.addEventListener('resize',draw)
const sizeCards=()=>all('.home-card').forEach(el=>{
 if(!el.hidden)el.style.setProperty('--open-height',el.querySelector('.info').scrollHeight+'px')
})
const sizes=new ResizeObserver(sizeCards)
all('.home-card .info').forEach(el=>sizes.observe(el))
document.fonts.ready.then(sizeCards)
sizeCards()
all('details').forEach(item=>{
 let current
 item.querySelector('summary').onclick=e=>{
  if(reduce.matches)return
  e.preventDefault()
  const expanding=!item.open||item.classList.contains('closing')
  const from=item.offsetHeight
  current?.cancel()
  item.open=true
  item.classList.toggle('closing',!expanding)
  item.style.overflow='hidden'
  const to=expanding?item.scrollHeight+1:item.querySelector('summary').offsetHeight+1
  current=item.animate([{height:from+'px'},{height:to+'px'}],{duration:280,easing:'ease-out'})
  current.onfinish=()=>{item.open=expanding;item.style.overflow='';item.classList.remove('closing');current=null}
 }
})

const drawing=$('.drawing')
const timings=[[0,350,480],[240,790,720],[970,660,580],[1480,1180,460],[2350,620,510],[2980,340,520]]
let drafting=[]
function plot(wait=false){
 drafting.forEach(anim=>anim.cancel())
 drafting=[]
 if(reduce.matches)return
 timings.forEach(([start,spread,duration],phase)=>{
  const items=all('.drawing [data-phase="'+phase+'"] :is(path,rect,circle,text)')
  items.forEach((item,index)=>{
   const label=item.tagName==='text'
   const length=label?0:item.getTotalLength()+1
   const frames=label?[{opacity:0},{opacity:1}]:[{strokeDasharray:length+'px',strokeDashoffset:length+'px'},{strokeDasharray:length+'px',strokeDashoffset:'0px'}]
   const anim=item.animate(frames,{duration,delay:start+spread*index/items.length,fill:'backwards',easing:'cubic-bezier(.36,.04,.3,1)'})
   if(wait)anim.pause()
   drafting.push(anim)
  })
 })
}
if('IntersectionObserver' in window && drawing.animate && !reduce.matches){
 plot(true)
 const observer=new IntersectionObserver(entries=>{
  if(entries.some(entry=>entry.isIntersecting)){
   drafting.forEach(anim=>anim.play())
   observer.disconnect()
  }
 },{rootMargin:'0px 0px -12% 0px'})
 observer.observe(drawing)
}
$('.legend button').onclick=()=>plot()
reduce.addEventListener('change',()=>{if(reduce.matches)drafting.forEach(anim=>anim.cancel())})

// Reveal each group once, leaving content visible if motion is disabled.
if ('IntersectionObserver' in window && Element.prototype.animate && !reduce.matches) {
 const active = new Map()
 const reveal = new IntersectionObserver(entries => {
  const rows = new Map()
  for (const entry of entries) {
   if (!entry.isIntersecting) continue
   const el = entry.target
   reveal.unobserve(el)
   if (reduce.matches || entry.boundingClientRect.top < header.offsetHeight || el.matches(':focus-within')) continue
   const row = Math.round(entry.boundingClientRect.top / 10)
   const order = rows.get(row) || 0
   rows.set(row, order + 1)
   const photo = el.matches('img,.brand')
   const frames = photo
    ? [{clipPath:'inset(0 0 100% 0)'},{clipPath:'inset(0 0 0% 0)'}]
    : [{opacity:0,translate:'0 20px'},{opacity:1,translate:'0 0'}]
   const motion = el.animate(frames, {
    duration:photo ? 850 : 620, delay:Math.min(order,3)*75,
    easing:'cubic-bezier(.22,.72,.21,1)', fill:'backwards'
   })
   active.set(el,motion)
   motion.onfinish = motion.oncancel = () => active.delete(el)
  }
 }, {rootMargin:'0px 0px 12px 0px'})
 all(`.head > *, .cards article, .filters, #catalog, #custom article,
      #price > img, #price > div, .estimate,
      .diagram, #case, #tabs, .steps article, #about .split > *,
      .team article, #faq > div:first-child, #faq details,
      #contact > *, footer .brand, footer .links, footer .bottom`)
  .forEach(el => reveal.observe(el))
 document.addEventListener('focusin', e => {
  for (const [el, motion] of active) if (el.contains(e.target)) motion.cancel()
 })
 reduce.addEventListener('change', () => {
  if (!reduce.matches) return
  reveal.disconnect()
  active.forEach(motion => motion.cancel())
 })
}
