
import { useState } from 'react';
import { CarRulePreview, PlanPreview } from './Plan';
import { SlidersHorizontal, ChevronRight, Sun, BatteryCharging, ChartPie, Zap, ArrowUpRight, House, CalendarDays, Wifi, type LucideIcon } from 'lucide-react';

const tabs = [
  { label: 'Solar', icon: Sun },
  { label: 'Payback', icon: ChartPie },
  { label: 'Battery', icon: BatteryCharging },
  { label: 'Controls', icon: SlidersHorizontal },
];
type Row = [LucideIcon, string, string, string];
type Screen = { title: string; number: string; subtitle: string; caption: string; rows: Row[] };
const screens: Screen[] = [
  {
    title: 'Solar today', number: '18.6', subtitle: 'kWh generated', caption: 'Where it went',
    rows: [[House,'Used at home','7.2 kWh','blue'], [BatteryCharging,'To battery','6.8 kWh','green'], [ArrowUpRight,'Exported','4.6 kWh','purple']],
  },
  {
    title: 'Payback', number: '£3,240', subtitle: 'of £10,800 earned back', caption: 'After 3 years',
    rows: [[Zap,'Bill savings','£2,470','amber'], [ArrowUpRight,'Export income','£770','green'], [CalendarDays,'Left to recover','£7,560','blue']],
  },
  {
    title: 'Battery', number: '80%', subtitle: '8 of 10 kWh stored', caption: 'EV charging',
    rows: [],
  },
];

function Gauge({level}: {level:number}) {
  const count = 50;
  return <svg className="gauge" viewBox="0 0 280 160" aria-hidden="true">
    {Array.from({length:count}, (_,i) =>
      <path key={i} transform={'rotate('+(-94+i*188/(count-1))+' 140 141)'} d="M140 13v23"
        stroke={i>=count*level ? '#d7e2eb' : level===.3 ? 'hsl('+(31+i*1.1)+' 100% 52%)' : '#28b883'}
        strokeWidth="4.8" strokeLinecap="round"/>)}
  </svg>
}

function Generation() {
  return <svg className="generation" viewBox="0 0 280 100" aria-hidden="true">
    <defs><linearGradient id="sunlight" x2="0" y2="1"><stop stopColor="#ffbb00" stopOpacity=".65"/><stop offset="1" stopColor="#ffbb00" stopOpacity="0"/></linearGradient></defs>
    <path d="M0 96 Q36 93 61 59 T95 41 T128 20 T155 16 T176 35 Q198 22 210 49 T280 96" stroke="#f6a700" strokeWidth="4" fill="url(#sunlight)"/>
  </svg>
}

export function PhonePreview() {
  const [showPlan,onPlanChange] = useState(false);
  const [index,select] = useState(1);
  const {title,number,subtitle,caption,rows} = screens[index];
  function open(i:number){
    if(i!==3) select(i);
    onPlanChange(i===3);
  }
  return <section id="preview" tabIndex={-1} className="device" aria-label="Interactive Wren preview with example figures">
    <div className="display">
      <div className="statusBar" aria-hidden="true">
        <b>9:41</b><i/>
        <div><svg viewBox="0 0 21 14" fill="currentColor"><rect y="9" width="4" height="5" rx="1"/><rect x="5.5" y="6" width="4" height="8" rx="1"/><rect x="11" y="3" width="4" height="11" rx="1"/><rect x="16.5" width="4" height="14" rx="1"/></svg>
        <Wifi strokeWidth={3.4}/><span/></div>
      </div>
      <div className="screenContent" hidden={!showPlan}><PlanPreview/></div>
      <div className="screenContent" hidden={showPlan} aria-live="polite" aria-atomic="true">
        <div className="screenTitle">{title}<small>Example</small></div>
        <div key={index} className="instrument">
          {index===0 ? <Generation/> : <Gauge level={index===1 ? .3 : .8}/>}
          <strong>{number}</strong><span>{subtitle}</span>
          <b>{['☀  Today','30% paid back','Charging'][index]}</b>
        </div>
        <div className="screenCaption">{caption}<button type="button" onClick={()=>open(3)}>Autopilot<ChevronRight/></button></div>
        {index===2 ? <CarRulePreview/> : <dl>{rows.map(([Icon,label,value,tint])=><div key={label}>
          <dt><i className={tint}><Icon strokeWidth={2.5}/></i>{label}</dt><dd>{value}</dd>
        </div>)}</dl>}
      </div>
      <div className="tabBar" role="group" aria-label="Explore the app preview">
        {tabs.map(({label,icon:Icon},i)=><button type="button" key={label} aria-pressed={(showPlan?3:index)===i} onClick={()=>open(i)}>
          <Icon strokeWidth={2.2}/>{label}
        </button>)}
      </div>
    </div>
  </section>;
}
