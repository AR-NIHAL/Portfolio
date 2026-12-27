import { useEffect, useState } from 'react'
import { ArrowDown, ArrowUp, ArrowUpRight, Check, Copy, Download, Github, Linkedin, Mail, MapPin, Menu, X } from 'lucide-react'
import Workspace from './Workspace'
import Projects from './Projects'
import Lab from './Lab'

const nav=[['home','Home'],['about','About'],['projects','Projects'],['experience','Experience'],['lab','ML Lab']]
const email='arnihal.cs@gmail.com'
const social=[
  {label:'GitHub',Icon:Github,url:'https://github.com/AR-NIHAL'},
  {label:'LinkedIn',Icon:Linkedin,url:'https://www.linkedin.com/in/arnihal/'},
  {label:'Email',Icon:Mail,url:'mailto:'+email},
]
const roles=[
  {company:'SpaGreen Creative',time:'Apr 2025 – Oct 2026',role:'Software Implementation Engineer',
   body:'I helped clients install and configure PHP applications, set up VPS environments, and resolve deployment issues. I worked with developers to reproduce bugs and document logs across marketing automation and point-of-sale products.'},
  {company:'Bondstein Technologies Limited',time:'Nov 2024 – Jan 2025',role:'Mobile Application Developer Intern',
   body:'I contributed to Android features in Kotlin and worked with senior developers to debug, test and fix application issues.'}
]
function Brand(){
  return <a href="#home" className="brand" aria-label="Nihal home"><img src="/mark.svg" alt=""/>Nihal<span>.</span></a>
}
function Social(){
  return <div className="social">{social.map(({label,Icon,url})=>
    <a key={label} aria-label={label} title={label} href={url} target={url.startsWith('https')?'_blank':undefined} rel="noreferrer"><Icon size={20} strokeWidth={1.75}/></a>)}</div>
}
function Header(){
  const [active,setActive]=useState('home')
  const [open,setOpen]=useState(false)
  useEffect(()=>{
    const sections=document.querySelectorAll<HTMLElement>('main > section')
    const sync=()=>{
      const section=Array.from(sections).reverse().find(el=>el.getBoundingClientRect().top<innerHeight*.37)
      const atEnd=scrollY+innerHeight>=document.documentElement.scrollHeight-3
      setActive(atEnd?'contact':section?.id||'home')
    }
    const escape=(e:KeyboardEvent)=>{if(e.key==='Escape')setOpen(false)}
    sync()
    addEventListener('scroll',sync,{passive:true})
    addEventListener('keydown',escape)
    return ()=>{removeEventListener('scroll',sync);removeEventListener('keydown',escape)}
  },[])
  return <header>
    <div className="wrap topbar" onClick={e=>{if((e.target as Element).closest('a'))setOpen(false)}}>
      <Brand/>
      <nav id="nav" className={open?'open':''} aria-label="Main">
        {nav.map(([id,title])=><a key={id} href={'#'+id} aria-current={active===id?'location':undefined}>{title}</a>)}
      </nav>
      <a className="talk" href="#contact" aria-current={active==='contact'?'location':undefined}>Let’s talk <ArrowUpRight size={17}/></a>
      <button className="hamburger" onClick={()=>setOpen(!open)} aria-label={open?'Close menu':'Open menu'} aria-controls="nav" aria-expanded={open}>
        {open?<X/>:<Menu/>}
      </button>
    </div>
  </header>
}
function Heading({number,title}:{number:string,title:string}) {
  return <h2><span>{number} /</span> {title}</h2>
}
function Contact(){
  const [status,setStatus]=useState('')
  const copy=async()=>{
    try {
      await navigator.clipboard.writeText(email)
      setStatus('Copied')
    } catch {
      setStatus('Select the email address to copy it.')
    }
  }
  useEffect(()=>{
    if(!status)return
    const timer=setTimeout(()=>setStatus(''),2500)
    return ()=>clearTimeout(timer)
  },[status])
  return <section className="wrap block contact" id="contact">
    <div>
      <div className="eyebrow">Get in touch</div>
      <h2>Let’s talk<span>.</span></h2>
    </div>
    <div className="reach">
      <a href={'mailto:'+email}>{email} <ArrowUpRight/></a>
      <button className="copy" onClick={copy} title="Copy email" aria-label="Copy email">{status==='Copied'?<Check/>:<Copy/>}</button>
      <span role="status">{status}</span>
    </div>
  </section>
}
export default function App() {
  return <>
    <a className="skip" href="#projects">Skip to projects</a>
    <Header/>
    <main>
      <section id="home">
        <div className="wrap hero">
          <div className="intro">
            <div className="eyebrow">Hello, I’m</div>
            <h1>Ashikur<br/>Rahman <em>Nihal.</em></h1>
            <p className="role">Software Implementation Engineer</p>
            <p className="bio">I help teams deploy and troubleshoot software. I’m exploring <strong>AI and machine learning</strong> by building small, interactive experiments.</p>
            <div className="actions">
              <a href="#projects" className="button primary">View projects <ArrowDown size={18}/></a>
              <a href="/Ashikur-Rahman-Nihal-CV.pdf" download className="button">Download CV <Download size={17}/></a>
            </div>
            <div className="details"><Social/><span className="location"><MapPin size={16}/> Dhaka, Bangladesh</span></div>
          </div>
          <Workspace/>
        </div>
      </section>
      <section className="wrap block" id="about">
        <Heading number="01" title="About me"/>
        <div className="about-layout">
          <div>
            <p className="lead">I like tracing a problem from a client’s first report to the line of code or setting that caused it.</p>
            <p>My background spans Android development and software implementation. I’ve worked with clients and developers in Dhaka to configure servers, reproduce bugs and get applications running.</p>
            <p>I studied Computer Science and Engineering at <strong>Green University of Bangladesh</strong>, earning my B.Sc. in February 2025.</p>
          </div>
          <div id="skills">
            <h3>Skills &amp; tools</h3>
            {[
              ['Deployment','Linux, SSH, Nginx, VPS, SSL, DNS'],
              ['Development','PHP, Kotlin, Dart, REST APIs, MySQL (basic)'],
              ['Troubleshooting','Postman, Chrome DevTools, error logs'],
              ['Collaboration','Git, GitHub, Jira, technical documentation']
            ].map(([title,items])=><div className="skill" key={title}><b>{title}</b><span>{items}</span></div>)}
          </div>
        </div>
      </section>
      <section className="wrap block" id="projects">
        <Heading number="02" title="Selected projects"/>
        <Projects/>
      </section>
      <section className="wrap block" id="experience">
        <Heading number="03" title="Experience"/>
        {roles.map(({time,role,company,body})=><article key={company} className="job">
          <span>{time}</span><div><h3>{role}</h3><b>{company}</b><p>{body}</p></div>
        </article>)}
      </section>
      <section className="wrap block" id="lab">
        <Heading number="04" title="Machine learning lab"/>
        <Lab/>
      </section>
      <Contact/>
    </main>
    <footer className="wrap"><small>© {new Date().getFullYear()} Ashikur Rahman Nihal</small><Social/><a href="#home">Back to top <ArrowUp size={16}/></a></footer>
  </>
}
