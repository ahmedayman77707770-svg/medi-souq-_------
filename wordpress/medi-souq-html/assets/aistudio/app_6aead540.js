const products = [
  {name:"جهاز قياس ضغط الدم",category:"devices",label:"الأجهزة الطبية",icon:"◉",desc:"مثال توضيحي لجهاز قياس ضغط للاستخدام المنزلي أو المهني.",supplier:"مورد تجريبي 01"},
  {name:"مقياس حرارة رقمي",category:"devices",label:"الأجهزة الطبية",icon:"♨",desc:"مثال توضيحي لمنتج قياس الحرارة.",supplier:"مورد تجريبي 02"},
  {name:"قفازات فحص طبية",category:"consumables",label:"المستهلكات الطبية",icon:"✋",desc:"مثال توضيحي لعبوة قفازات فحص طبية.",supplier:"مورد تجريبي 03"},
  {name:"شاش طبي معقم",category:"consumables",label:"المستهلكات الطبية",icon:"▤",desc:"مثال توضيحي لمستهلكات العناية والجروح.",supplier:"مورد تجريبي 01"},
  {name:"طقم أدوات جراحية",category:"surgical",label:"الأدوات الجراحية",icon:"⚕",desc:"مثال توضيحي لأدوات جراحية؛ يلزم التحقق من المواصفات والتراخيص.",supplier:"مورد تجريبي 04"},
  {name:"كرسي متحرك",category:"furniture",label:"التجهيزات الطبية",icon:"♿",desc:"مثال توضيحي لأحد منتجات التجهيزات الطبية.",supplier:"مورد تجريبي 05"}
];
const grid=document.getElementById("productGrid"), search=document.getElementById("searchInput"), count=document.getElementById("resultCount"), empty=document.getElementById("emptyState");
let activeCategory="all";
function render(){
  const term=search.value.trim().toLowerCase();
  const filtered=products.filter(p=>(activeCategory==="all"||p.category===activeCategory)&&(!term||(p.name+" "+p.label+" "+p.supplier).toLowerCase().includes(term)));
  grid.innerHTML=filtered.map(p=>`<article class="product-card"><div class="product-visual">${p.icon}</div><div class="product-info"><span class="tag">${p.label}</span><h3>${p.name}</h3><p>${p.desc}</p><div class="supplier-line"><span>المورد</span><b>${p.supplier}</b></div><button type="button" class="interest-btn" data-name="${p.name}">استفسر عن المنتج</button></div></article>`).join("");
  count.textContent=`${filtered.length} منتجات تجريبية`;
  empty.hidden=filtered.length!==0;
}
document.querySelectorAll(".category").forEach(btn=>btn.addEventListener("click",()=>{document.querySelectorAll(".category").forEach(x=>x.classList.remove("active"));btn.classList.add("active");activeCategory=btn.dataset.category;render()}));
document.getElementById("searchBtn").addEventListener("click",render);
search.addEventListener("input",render);
document.getElementById("clearFilter").addEventListener("click",()=>{search.value="";activeCategory="all";document.querySelectorAll(".category").forEach(x=>x.classList.toggle("active",x.dataset.category==="all"));render()});
const dialog=document.getElementById("supplierDialog");
["supplierTop","supplierMain"].forEach(id=>document.getElementById(id).addEventListener("click",()=>dialog.showModal()));
grid.addEventListener("click",e=>{const btn=e.target.closest(".interest-btn");if(btn)alert("هذا نموذج تجريبي فقط. المنتج غير معروض للبيع ولا يوجد مورد حقيقي مرتبط به: "+btn.dataset.name)});
document.getElementById("supplierForm").addEventListener("submit",e=>{
  e.preventDefault();
  const data=Object.fromEntries(new FormData(e.currentTarget).entries());
  if(!data.business||!data.contact||!data.phone||!data.governorate||!data.type){document.getElementById("formMessage").textContent="يرجى استكمال البيانات.";return}
  const msg=document.getElementById("formMessage");
  msg.textContent="تم اختبار النموذج بنجاح. لم تُرسل البيانات أو تُحفظ على الإنترنت؛ هذه النسخة محلية فقط.";
  msg.classList.remove("error");
});
render();