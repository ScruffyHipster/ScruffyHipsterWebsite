import { useState } from 'react';
import { ArrowUpRight, BatteryCharging, Cloud, House, Sun } from 'lucide-react';

const plans = [
  {
    label:'Sunny', icon: Sun,
    reason:'More of tomorrow’s sunshine can power your evening at home.',
    steps:[
      [BatteryCharging, '02:00', 'Charge to 30%', 'blue'],
      [Sun, '10:00', 'Store sunshine', 'amber'],
      [ArrowUpRight, '13:00', 'Export surplus', 'green'],
      [House, '17:00', 'Power home', 'purple'],
    ],
  },
  {
    label:'Cloudy', icon: Cloud,
    reason:'Keep evening costs down, even on a cloudy day.',
    steps:[
      [BatteryCharging, '02:00', 'Charge to 90%', 'blue'],
      [House, '07:00', 'Power home', 'purple'],
      [Sun, '12:00', 'Store sunshine', 'amber'],
      [House, '17:00', 'Power home', 'purple'],
    ],
  },
] as const;

export function PlanPreview(){
  const [forecast,choose] = useState(0);
  const [automatic,setAutomatic] = useState(true);
  const [approved,setApproved] = useState(false);
  const plan=plans[forecast];
  return <div className="planScreen">
    <div className="screenTitle">Battery plan<small>Demo</small></div>
    <div className="forecast" role="group" aria-label="Tomorrow’s example forecast">
      {plans.map(({label,icon:Icon},i)=><button key={label} type="button" aria-pressed={i===forecast}
        onClick={()=>{if(i!==forecast){choose(i);setApproved(false)}}}><Icon/>{label}</button>)}
    </div>
    <p aria-live="polite">{plan.reason}</p>
    <dl aria-label="Tomorrow’s example schedule" aria-live="polite">
      {plan.steps.map(([Icon,time,action,tint])=><div key={time}>
        <dt><i className={tint}><Icon strokeWidth={2.5}/></i>{time}</dt><dd>{action}</dd>
      </div>)}
    </dl>
    <button className="mode" type="button" role="switch" aria-checked={automatic}
      onClick={()=>{setAutomatic(!automatic);setApproved(false)}}>Automatic<i/></button>
    {automatic ? <small>Runs each day without approval</small> :
      <button type="button" className="approve" disabled={approved} onClick={()=>setApproved(true)}>
        {approved?'Plan approved for tomorrow':'Approve tomorrow’s plan'}
      </button>}
  </div>;
}

export function CarRulePreview(){
  const [rule,choose] = useState<number | null>(null);
  const results = [
    'Keep the battery for your home.',
    'Keep half your battery for the house.',
    'Your car could draw down to your normal reserve.',
  ];
  return <div className="carRule">
    <div>Can the home battery charge your car?</div>
    <div role="group" aria-label="Example EV charging rule">
      {['Never','Above 50%','Yes'].map((label,i)=><button type="button" key={label}
        onClick={()=>choose(i)} aria-pressed={i===rule}>{label}</button>)}
    </div>
    <p aria-live="polite">{rule===null?'Choose how much to keep for home.':results[rule]}</p>
  </div>
}
