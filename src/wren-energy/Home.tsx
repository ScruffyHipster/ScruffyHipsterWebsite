
import { useState } from 'react';
import { ChevronDown, Sun, Zap, BatteryCharging, PlugZap } from 'lucide-react';
import { Brand } from './Brand';
import { productName } from './product';
import { HomeBenefits, Hosting } from './benefits/HomeBenefits';
import { PhonePreview } from './preview/PhonePreview';
import { Signup } from './waitlist/Signup';
import { register } from './waitlist/browser';

function JoinLink({children}:{children:React.ReactNode}) {
  return <a className="cta" href="#join" onClick={(e)=>{
    e.preventDefault();
    document.getElementById('join')?.scrollIntoView({block:'center'});
    (document.getElementById('email')||document.getElementById('join'))?.focus({preventScroll:true});
  }}>{children}</a>;
}

const examples = [
  {year:1, saved:870, exported:210, recovered:1080, left:9720, cells:6},
  {year:2, saved:1650, exported:510, recovered:2160, left:8640, cells:12},
  {year:3, saved:2470, exported:770, recovered:3240, left:7560, cells:18},
  {year:4, saved:3450, exported:1230, recovered:4680, left:6120, cells:26},
  {year:5, saved:4310, exported:1450, recovered:5760, left:5040, cells:32},
];
const pounds = (n:number) => '£'+n.toLocaleString('en-GB');

const breakdown = [
  {label:"Bill savings",icon:Zap,key:"saved"},
  {label:"Export income",icon:PlugZap,key:"exported"},
  {label:"Left to recover",icon:BatteryCharging,key:"left"},
] as const;

function Tour() {
  const [chosen,setChosen] = useState(2);
  const current = examples[chosen];
  return <section className="tour wrap" id="payback">
    <div className="intro"><h2>See how much you’ve earned back.</h2>
    <p>See what five years of savings could look like for a home with £10,800 of solar panels and battery storage.</p></div>
    <div className="demo">
      <div className="illustration">
        <img width={480} height={320} src="/assets/wren-energy/home.png" alt="" loading="lazy"/>
        <div className="panel">
          <span className="paneltop"><Sun size={20}/> Your payback panel</span>
          <div className="squares" aria-label={current.cells+' of 60 cells lit'}>
            {Array.from({length:60},(_,i)=><i key={i} className={(5-Math.floor(i/10))*10+i%10<current.cells?'lit':''}/>)}
          </div>
          <span className="caption">Each square represents £180 earned back.</span>
        </div>
      </div>
      <div className="values">
        <div className="chooser" role="group" aria-label="Years since installation">
          {examples.map((e,i)=><button key={e.year} aria-pressed={i===chosen} onClick={()=>setChosen(i)}>Year {e.year}</button>)}
        </div>
        <div aria-live="polite" aria-atomic="true">
          <p className="recovered"><strong>{pounds(current.recovered)}</strong> earned back</p>
          <dl>{breakdown.map(({label,icon:Icon,key})=><div key={key}><dt><Icon size={19}/>{label}</dt><dd>{pounds(current[key])}</dd></div>)}</dl>
        </div>
        <p className="explainer">Know how much of your investment you’ve recovered and when you could break even. You’ll also see whether Autopilot is saving you extra.</p>
      </div>
    </div>
  </section>
}

const questions = [
  ['Do I need solar panels, a battery and an EV?', 'No. We’re building Wren for homes with any combination of the three. Early access starts with UK homes using FoxESS and Octopus Energy.'],
  ['Can I leave it to Autopilot?', 'You’ll be able to leave day-to-day charging and exports to Autopilot, approve plans yourself or pause automatic changes whenever you want.'],
  ['Can I keep my EV from draining the house battery?', 'Yes, that’s the plan. You’ll be able to keep as much of your battery as you want for the house, even when the car is plugged in.'],
  ['What’s available in early access?', 'The app already shows energy use, bill savings and payback. Automatic control, EV charging and cloud hosting are in development. The preview uses example figures.'],
  ['What does it cost?', 'Joining the waitlist is free. We’ll share pricing before you decide whether to use the app.']
];

export default function Home() {
  return <main id="top">
    <div className="bar"><header className="wrap"><Brand home/><nav aria-label="Main"><a href="#how">Your setup</a><a href="#hosting">Hosting</a><a href="#faq">FAQs</a><a href="/wren-energy/blog/">Blog</a><JoinLink>UK early access</JoinLink></nav></header></div>
    <div className="hero">
      <div className="landscape" aria-hidden="true"/>
      <div className="wrap heroContent">
        <div className="pitch">
          <div className="eyebrow">{productName}</div>
          <h1>Your energy,<br/>on autopilot.</h1>
          <p className="lede">Wren will take care of charging and exports for you. See what your panels, battery or EV save you without checking prices every night.</p>
          <Signup register={register} source="/"/>
        </div>
        <PhonePreview/>
      </div>
    </div>
    <HomeBenefits/>
    <Tour/>
    <Hosting/>
    <section className="questions" id="faq"><div className="wrap faq">
      <div><h2>Good to know</h2><p>Still have a question? <a href="mailto:support@scruffyhipster.com">Ask Tom</a></p></div>
      <div className="group">{questions.map(([q,a])=><details key={q}><summary>{q}<ChevronDown size={20} aria-hidden/></summary><p>{a}</p></details>)}</div>
    </div></section>
    <footer className="wrap"><Brand home/><a href="/wren-energy/blog/">Wren blog</a><span>Built for UK homes by <a href="https://scruffyhipster.com">Scruffy Hipster</a></span><JoinLink>Join the waitlist</JoinLink></footer>
  </main>;
}
