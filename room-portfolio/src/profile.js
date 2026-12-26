import {portfolio as data} from './data/portfolio.js'
import './profile.css'
import {studyStops} from './study.js'

export const headings={about:'About me',experience:'Experience',projects:'Projects',contact:'Contact'}
function node(tag,cls,text){
  const el=document.createElement(tag)
  if(cls) el.className=cls
  if(text!=null) el.textContent=text
  return el
}
function button(text,action,cls='cv-button'){
  const el=node('button',cls,text)
  el.type='button'
  el.onclick=action
  return el
}
function link(text,href,cls=''){
  const el=node('a',cls,text)
  el.href=href
  if(href.startsWith('https:')){
    el.target='_blank'
    el.rel='noopener noreferrer'
  }
  return el
}
export function downloadCV(){
  const el=link('Download CV',data.pdf,'cv-download')
  el.download='Esrat-Jahan-Elora-CV.pdf'
  el.setAttribute('aria-label','Download CV (PDF)')
  return el
}
function photo(){
  const picture=node('img','headshot')
  picture.src=data.photo
  picture.alt=data.name
  return picture
}
function records(list){
  const rows=node('div','cv-records')
  for(const item of list){
    const row=node('section','cv-entry')
    const top=node('div','cv-heading')
    top.append(node('h3','',item.place),node('span','cv-date',item.when))
    row.append(top,node('p','cv-position',item.role))
    if(item.location) row.append(node('p','cv-location',item.location))
    if(item.note) row.append(node('p','cv-note',item.note))
    if(item.details){
      const bullets=node('ul','cv-bullets')
      for(const line of item.details) bullets.append(node('li','',line))
      const more=node('details','cv-more')
      more.append(node('summary','','Training details'),bullets)
      row.append(more)
    }
    rows.append(row)
  }
  return rows
}
function publications(){
  const papers=node('div','cv-records')
  for(const item of data.publications){
    const entry=node('section','cv-entry')
    entry.append(node('p','cv-note',item.authorship+' · '+item.year),node('h3','',item.name),
      node('p','cv-location',item.journal),link('doi.org/'+item.doi+' ↗','https://doi.org/'+item.doi,'cv-doi'))
    papers.append(entry)
  }
  return papers
}
function skills(){
  const groups=node('div','cv-skills')
  for(const group of data.skills){
    const labels=node('ul','cv-tags')
    group.items.forEach(item=>labels.append(node('li','',item)))
    groups.append(node('h3','',group.title),labels)
  }
  return groups
}
function profile(visit){
  const wrap=node('div','cv-bio')
  const identity=node('div','cv-identity')
  const label=node('div')
  label.append(node('h3','',data.name),node('p','cv-note',data.role+' · North South University'))
  identity.append(photo(),label)
  const actions=node('div','cv-actions')
  actions.append(button('Experience',()=>visit('experience')),button('View projects',()=>visit('projects')),downloadCV())
  wrap.append(identity,node('p','',data.intro),node('p','',data.bio),node('p','',data.objective),actions)
  return wrap
}
function contact(){
  const box=node('div','cv-contact')
  box.append(photo(),node('h3','',data.name),node('p','cv-location',data.location))
  const links=node('div','cv-links')
  links.append(link(data.email,'mailto:'+data.email),link(data.phone,'tel:'+data.phone),
    link('LinkedIn · elora25 ↗',data.linkedin),downloadCV())
  box.append(links)
  return box
}
function art(item){
  const img=node('img','cv-illustration')
  img.src=item.image
  img.alt=item.alt
  return img
}

// Both the projected desktop and the non-WebGL navigation use these views.
export function mountSection(root,key,visit,initialTab){
  const page=node('div','cv-page')
  page.dataset.section=key
  const choices=node('div','cv-choices')
  choices.setAttribute('role','group')
  const study=studyStops[key]
  choices.setAttribute('aria-label',study?'Academic profile sections':headings[key]+' sections')
  const view=node('div','cv-view')
  view.tabIndex=-1
  const scrollBox=root.closest('dialog#detail')||root
  root.append(page)
  page.append(choices,view)
  let selected=null

  function setContent(content,focus=false){
    view.replaceChildren(content)
    scrollBox.scrollTop=0
    if(focus) view.focus({preventScroll:true})
  }
  function gallery(){
    const tiles=node('div','cv-tiles')
    data.projects.forEach((item,i)=>{
      const btn=button('',()=>detail(i),'cv-project')
      btn.dataset.project=i
      const text=node('div')
      text.append(node('strong','',item.label),node('span','',item.when))
      btn.append(art(item),text)
      tiles.append(btn)
    })
    return tiles
  }
  function detail(i){
    selected=i
    const item=data.projects[i]
    const wrap=node('div','cv-detail')
    const actions=node('div','cv-switch')
    actions.append(button('← All projects',()=>{
      selected=null
      setContent(gallery())
      view.querySelector('[data-project="'+i+'"]').focus()
    },'cv-all'))
    actions.append(node('span','',(i+1)+' / '+data.projects.length))
    for (const dir of [-1,1]){
      const control=button(dir<0?'←':'→',()=>step(dir))
      control.setAttribute('aria-label',dir<0?'Previous project':'Next project')
      actions.append(control)
    }
    const info=node('div','cv-study')
    const copy=node('div')
    copy.append(node('p','cv-note',item.when),node('h3','',item.name))
    if(item.note) copy.append(node('p','',item.note))
    info.append(art(item),copy)
    wrap.append(actions,info)
    setContent(wrap,true)
  }
  function step(by){
    const n=data.projects.length
    detail((selected+by+n)%n)
  }
  function tabs(items,initial){
    const entries=Object.entries(items)
    function select(i){
      selected=null
      for(const [n,btn] of [...choices.children].entries()) btn.setAttribute('aria-pressed',String(n===i))
      setContent(entries[i][1]())
    }
    entries.forEach(([name],i)=>choices.append(button(name,()=>select(i),'cv-choice')))
    select(Math.max(0,Object.keys(items).indexOf(initial)))
  }
  if(study) tabs({Education:()=>records(data.education),'Research projects':gallery},study.section)
  if(key==='about') tabs({Profile:()=>profile(visit),Education:()=>records(data.education),Skills:skills,Honors:()=>records(data.honors)},initialTab)
  if(key==='experience') tabs({'Work & training':()=>records(data.experience),'Volunteer experience':()=>records(data.activities),Certification:()=>records(data.certifications)})
  if(key==='projects') tabs({'Research projects':gallery,Publications:publications})
  if(key==='contact'){
    choices.remove()
    setContent(contact())
  }
  return event=>{
    if(selected==null||event.altKey||event.ctrlKey||event.metaKey||event.target.closest('.os-titlebar,#start-menu')) return
    if(event.key==='ArrowRight'||event.key==='ArrowLeft'){
      event.preventDefault()
      step(event.key==='ArrowRight'?1:-1)
    }
  }
}
