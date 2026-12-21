const $=s=>document.querySelector(s), all=s=>[...document.querySelectorAll(s)]
const languages=['ko','en','ja']
const words = [
 {
  host:'혼자 운영하는 작은 가게예요.', order:['주문은 ', '바에서', ' 부탁드려요.'],
  enter:'메뉴판 보기', info:'이용 안내', orders:'주문',
  time:'이용 시간', duration:'테이블당 2시간', water:'물', self:'냉장고에 준비해 두었어요.\n편하게 가져다 드세요.',
  wc:'화장실', floor:'1층 · 비밀번호',
  wifi:'와이파이', ig:'인스타그램', search:'메뉴 이름이나 재료 검색', cancel:'취소', empty:'검색 결과가 없어요.',
  allergy:'알레르기가 있다면 직원에게 알려주세요.', close:'닫기',
  qrAlt:'와이파이 연결 QR 코드', qr:'카메라로 QR 코드를 스캔해 주세요.'
 },
 {
  host:'I run this little bar on my own.', order:['Please order ', 'at the bar', '.'],
  enter:'View menu', info:'Bar info', orders:'Orders',
  time:'Time', duration:'2 hours per table', water:'Water', self:'Please help yourself to chilled water from the fridge.',
  wc:'Restroom', floor:'1st floor · Code',
  wifi:'Wi-Fi', ig:'Instagram', search:'Search dishes or ingredients', cancel:'Cancel', empty:'No matches found.',
  allergy:'Please tell us about any allergies.', close:'Close', qrAlt:'Wi-Fi QR code', qr:'Scan this code with your camera to join the Wi-Fi.'
 },
 {
  host:'一人で切り盛りしている小さなお店です。', order:['ご注文は', 'カウンター', 'でお願いします。'],
  enter:'メニューを見る', info:'ご利用案内', orders:'ご注文',
  time:'ご利用時間', duration:'1組につき2時間', water:'お水', self:'冷蔵庫のお水をどうぞご自由にお取りください。',
  wc:'お手洗い', floor:'1階 · 暗証番号',
  wifi:'Wi-Fi', ig:'Instagram', search:'料理名や食材で検索', cancel:'取消', empty:'見つかりませんでした。',
  allergy:'アレルギーのある方はスタッフにお知らせください。', close:'閉じる', qrAlt:'Wi-Fi接続用QRコード', qr:'カメラでQRコードを読み取ってください。'
 }
]
const list=$('#list'),nav=$('nav'),query=$('#query'),form=$('form'),dialog=$('dialog'),dock=$('.dock')
$('.footlinks').replaceWith($('.links').cloneNode(true))
// Keep the fallback landing-page code and the translated sheets in sync.
const doorCode=$('#door-code').textContent
let active=-1
function el(tag,parent,label){
 const n=document.createElement(tag)
 if(label!=null)n.textContent=label
 parent.append(n)
 return n
}
const welcome=$('#welcome'), menu=$('#menu')
function renderInfo(t){
 const [before,accent,after]=t.order
 $('#order').replaceChildren(before)
 el('b',$('#order'),accent)
 $('#order').append(after)
 for (const dl of all('dl')) {
  dl.replaceChildren()
  const row=(icon,label,value)=>{
   const dt=el('dt',dl)
   dt.innerHTML='<svg aria-hidden="true"><use href="#'+icon+'"/></svg>'
   el('span',dt,label)
   return el('dd',dl,value)
  }
  if(dl.classList.contains('details')) row('bell',t.orders,t.order.join(''))
  row('time',t.time,t.duration)
  row('glass',t.water,t.self)
  const wc=row('door',t.wc,t.floor+' ')
  el('b',wc,doorCode)
 }
}
function render(i){
 const t=words[i]
 document.documentElement.lang=languages[i]
 all('#langs button').forEach((b,j)=>b.setAttribute('aria-pressed',i===j))
 const strings={'#host':t.host,'#enter span':t.enter,'#cancel':t.cancel,'#empty':t.empty,
  'footer p':t.allergy,'#qr p':t.qr,'[data-wifi]':t.wifi,'.social':t.ig,'[data-info]':t.info}
 for(const [selector,label] of Object.entries(strings))all(selector).forEach(n=>n.textContent=label)
 $('#qr img').alt=t.qrAlt
 $('#close').setAttribute('aria-label',t.close)
 $('#find').setAttribute('aria-label',t.search)
 query.placeholder=t.search;query.setAttribute('aria-label',t.search)
 renderInfo(t)
 renderMenu(i)
}
function renderMenu(i){
 nav.replaceChildren()
 list.replaceChildren()
 active=-1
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
 if(menu.hidden||nav.hidden)return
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
function reset(){
 form.hidden=true
 nav.hidden=false
 query.value=''
 filter()
 active=-1
}
$('#find').onclick=()=>{form.hidden=false;nav.hidden=true;$('#menu').scrollIntoView();query.focus({preventScroll:true})}
query.oninput=()=>{filter();$('#menu').scrollIntoView()}
form.onsubmit=e=>{e.preventDefault();query.blur()}
$('#cancel').onclick=()=>{reset();$('#menu').scrollIntoView();sync()}
function changePage(open){
 welcome.hidden=open
 menu.hidden=!open
 reset()
 window.scrollTo(0,0)
 if(open){
  menu.focus({preventScroll:true})
  sync()
 }else{
  $('#langs [aria-pressed=true]').focus({preventScroll:true})
 }
}
if ('scrollRestoration' in history) history.scrollRestoration='manual'
// Keep the QR landing page as the initial view on a fresh load.
// The phone's Back gesture returns to the notice, with no extra confirmation.
history.replaceState({menu:false},'')
$('#enter').onclick=()=>{
 history.pushState({menu:true},'')
 changePage(true)
}
$('#home').onclick=()=>history.back()
addEventListener('popstate',event=>{
 if(dialog.open)dialog.close()
 changePage(Boolean(event.state?.menu))
})
function show(pane){
 const wifi=pane==='wifi'
 $('.details').setAttribute('aria-hidden',wifi)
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
all('#langs button').forEach((b,i)=>b.onclick=()=>{
 if(b.getAttribute('aria-pressed')==='true') return
 render(i)
 try{localStorage.setItem('sanchez-v7',languages[i])}catch{}
})
let init=0
try{init=Math.max(0,languages.indexOf(localStorage.getItem('sanchez-v7')))}catch{}
render(init)
addEventListener('scroll',sync,{passive:true})
addEventListener('resize',()=>{active=-1;sync()})
