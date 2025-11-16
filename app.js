let notes = JSON.parse(localStorage.getItem("notes"))||[]
let trash = JSON.parse(localStorage.getItem("trash"))||[]

const nt = document.getElementById("noteTitle")
const nc = document.getElementById("noteContent")
const tg = document.getElementById("noteTag")
const si = document.getElementById("searchInput")

const pinBox = document.getElementById("pinnedNotes")
const mainBox = document.getElementById("notesContainer")

let view = "all"

document.getElementById("addNote").addEventListener("click",()=>{
if(!nt.value.trim() && !nc.value.trim()) return

notes.push({
id:Date.now(),
title:nt.value,
content:nc.value,
tag:(tg.value||"").toLowerCase(),
pinned:false,completed:false
})

save()
render()
nt.value="";nc.value="";tg.value=""
})

function save(){
localStorage.setItem("notes",JSON.stringify(notes))
localStorage.setItem("trash",JSON.stringify(trash))
}

function render(){

pinBox.innerHTML=""
mainBox.innerHTML=""

let q = si.value.toLowerCase()

let arr=[]

if(view==="all")arr=notes
else if(view==="pinned")arr=notes.filter(a=>a.pinned)
else if(view==="completed")arr=notes.filter(a=>a.completed)
else if(view==="tasks")arr=notes.filter(a=>a.tag==="task")
else if(view==="trash")arr=trash

arr = arr.filter(a=>a.title.toLowerCase().includes(q)||a.content.toLowerCase().includes(q))

arr.forEach(n=>{
let d=document.createElement("div")
d.className="note-card"

d.innerHTML=`
<h3 contenteditable="true" data-i="${n.id}" data-f="title">${n.title}</h3>
<p contenteditable="true" data-i="${n.id}" data-f="content">${n.content}</p>
<small>#${n.tag}</small>
${view!=="trash"?
`<input type="checkbox" ${n.completed?"checked":""} onchange="done(${n.id})">
<span class="pin" onclick="pin(${n.id})">📌</span>
<span class="delete" onclick="rem(${n.id})">Delete</span>`:""}
`

if(n.pinned && view==="all") pinBox.appendChild(d)
else mainBox.appendChild(d)
})
edit()
}

function edit(){
document.querySelectorAll("[contenteditable]").forEach(e=>{
e.addEventListener("input",()=>{
let id=e.getAttribute("data-i")
let f = e.getAttribute("data-f")
let x=notes.find(a=>a.id==id)
if(x){ x[f]=e.innerText; save() }
})
})
}

function rem(id){
let x=notes.find(a=>a.id===id)
if(x)trash.push(x)
notes=notes.filter(a=>a.id!==id)
save()
render()
}

function pin(id){
let x=notes.find(a=>a.id===id)
x.pinned=!x.pinned; save(); render()
}

function done(id){
let x=notes.find(a=>a.id===id)
x.completed=!x.completed; save(); render()
}

si.addEventListener("input",render)

document.querySelectorAll(".side-btn").forEach(b=>{
b.addEventListener("click",()=>{
document.querySelector(".side-btn.active")?.classList.remove("active")
b.classList.add("active")

let t = b.innerText.toLowerCase().trim()
if(t==="all notes") view="all"
else view=t

if(view!=="dark mode") render()
})
})

document.getElementById("toggleTheme").addEventListener("click",()=>{
document.body.classList.toggle("dark")
})

render()
