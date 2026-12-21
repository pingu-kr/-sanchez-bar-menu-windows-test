const $=s=>document.querySelector(s), all=s=>[...document.querySelectorAll(s)]
const languages=['ko','en','ja']
const words=[
 ['전 한 장에 막걸리 한 사발.','메뉴판 보기','주문은 바에서 해주세요.','이용 안내','이용 시간','2시간','화장실','1층 · 비밀번호 0000* (테스트용)','물','냉장고에서 꺼내 드세요.','메뉴 이름이나 재료 검색','취소','검색 결과가 없어요.','알레르기가 있다면 직원에게 알려주세요.','닫기','테스트용 QR입니다. 이 화면에서는 와이파이에 연결할 수 없어요.','주문'],
 ['Crisp jeon, a bowl of makgeolli.','View menu','Please order at the bar.','Bar info','Time','Two hours per table.','Restroom','1st floor · Code 0000* (demo)','Water','Help yourself from the fridge.','Search dishes or ingredients','Cancel','No matches found.','Please tell us about any allergies.','Close','Demo image only. Wi-Fi access is disabled.','Orders'],
 ['今夜はチヂミとマッコリで乾杯。','メニューを見る','ご注文はカウンターでお願いします。','ご案内','時間','ご利用は2時間までです。','お手洗い','1階 · 暗証番号 0000*（テスト用）','お水','冷蔵庫からご自由にどうぞ。','料理名や食材で検索','取消','見つかりませんでした。','アレルギーのある方はスタッフにお知らせください。','閉じる','テスト画像です。Wi-Fiには接続できません。','ご注文']
]
const list=$('#list'),nav=$('nav'),query=$('#query'),form=$('form'),dialog=$('dialog'),dock=$('.dock')
$('.footlinks').replaceWith($('.links').cloneNode(true))
let t,active=-1
function el(tag,parent,label){
 const n=document.createElement(tag)
 if(label!=null)n.textContent=label
 parent.append(n)
 return n
}
function render(i){
 t=words[i];document.documentElement.lang=languages[i]
 all('#langs button').forEach((b,j)=>b.setAttribute('aria-pressed',i===j))
 for(const [id,k] of [['#tag',0],['#enter span',1],['#order',2],['#cancel',11],['#empty',12],['footer p',13],['#qr p',15]])$(id).textContent=t[k]
 all('[data-wifi]').forEach(b=>b.textContent=i===0?'와이파이':'Wi-Fi')
 all('.social').forEach(b=>b.textContent=i===0?'인스타그램':'Instagram')
 all('[data-info]').forEach(b=>b.textContent=t[3])
 for(const id of ['#close','#find'])$(id).setAttribute('aria-label',id==='#close'?t[14]:t[10])
 query.placeholder=t[10];query.setAttribute('aria-label',t[10])
 const dl=$('dl');dl.replaceChildren()
 for(const [a,b,icon] of [[16,2,'bell'],[4,5,'time'],[6,7,'door'],[8,9,'glass']]){
  const dt=el('dt',dl)
  dt.innerHTML='<svg aria-hidden="true"><use href="#'+icon+'"/></svg>'
  el('span',dt,t[a]);el('dd',dl,t[b])
 }
 nav.replaceChildren();list.replaceChildren();active=-1
 M.forEach((c,j)=>{
  const section=el('section',list);section.id=c[0]
  const b=el('button',nav,c[i+1]);b.onclick=()=>jump(section)
  const h=el('h2',section);el('small',h,String(j+1).padStart(2,'0'));el('span',h,c[i+1])
  c[4].forEach(item=>{
   const a=el('article',section)
   if(/시그니처/.test(item[3]))el('em',a,'✦ SIGNATURE')
   const row=el('div',a);row.className='row'
   el('h3',row,item[i]);el('strong',row,'₩'+item[6])
   if(item[i+3])el('p',a,item[i+3])
   a.dataset.search=item.slice(0,6).join(' ').toLowerCase()
  })
 })
 reset();sync()
}
function jump(s){
 const top=s.getBoundingClientRect().top+scrollY-dock.offsetHeight
 window.scrollTo({top,behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'})
}
function sync(){
 if(nav.hidden)return
 let j=0
 Array.from(list.children).forEach((s,i)=>{if(s.getBoundingClientRect().top<=dock.offsetHeight+45)j=i})
 if(scrollY+innerHeight>=document.documentElement.scrollHeight-2)j=M.length-1
 if(active===j)return
 active=j
 Array.from(nav.children).forEach((b,i)=>b.setAttribute('aria-current',i===j))
 const b=nav.children[j],r=b.getBoundingClientRect(),n=nav.getBoundingClientRect()
 if(r.left<n.left+10||r.right>n.right-10)nav.scrollLeft+=r.left-n.left-(n.width-r.width)/2
}
function filter(){
 const q=query.value.trim().toLowerCase()
 all('article').forEach(a=>a.hidden=!a.dataset.search.includes(q))
 all('section').forEach(s=>s.hidden=!s.querySelector('article:not([hidden])'))
 $('#empty').hidden=!!list.querySelector('section:not([hidden])')
}
function reset(){form.hidden=true;nav.hidden=false;query.value='';filter();active=-1}
$('#find').onclick=()=>{form.hidden=false;nav.hidden=true;$('#menu').scrollIntoView();query.focus({preventScroll:true})}
query.oninput=()=>{filter();$('#menu').scrollIntoView()}
form.onsubmit=e=>{e.preventDefault();query.blur()}
$('#cancel').onclick=()=>{reset();$('#menu').scrollIntoView();sync()}
$('#home').onclick=()=>{reset();scrollTo(0,0);$('#enter').focus({preventScroll:true})}
function show(pane){
 const wifi=pane==='wifi'
 $('dl').setAttribute('aria-hidden',wifi)
 $('#qr').setAttribute('aria-hidden',!wifi)
 all('[data-pane]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.pane===pane))
 if(!dialog.open){
  dialog.showModal()
  $('#close').focus({preventScroll:true})
 }
 dialog.scrollTop=0
}
all('[data-open]').forEach(b=>b.onclick=()=>show(b.dataset.open))
all('[data-pane]').forEach(b=>b.onclick=()=>show(b.dataset.pane))
$('#close').onclick=()=>dialog.close()
dialog.onclick=e=>{if(e.target===dialog)dialog.close()}
all('#langs button').forEach((b,i)=>b.onclick=()=>{render(i);try{localStorage.setItem('sanchez-v5',languages[i])}catch{}})
let init=0
try{init=Math.max(0,languages.indexOf(localStorage.getItem('sanchez-v5')))}catch{}
render(init)
addEventListener('scroll',sync,{passive:true})
addEventListener('resize',()=>{active=-1;sync()})
