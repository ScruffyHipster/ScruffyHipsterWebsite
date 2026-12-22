import { useState } from 'react';
import { Sun, BatteryCharging, CarFront, Check, Cloud, Server } from 'lucide-react';

const equipment = [
  {label:'Solar panels', icon:Sun, id:'solar'},
  {label:'Battery', icon:BatteryCharging, id:'battery'},
  {label:'EV', icon:CarFront, id:'ev'},
] as const;

const outcomes = {
  solar: [
    'Know what your roof earns.',
    'See how much your panels have knocked off your bills, what you’ve earned from exports and how close you are to breaking even. Leave the spreadsheet behind.',
  ],
  battery: [
    'Stop checking prices before bed.',
    'Let Autopilot manage your battery so you can spend less on electricity at busy times. Keep the reserve you want for home without resetting a timer every night.',
  ],
  ev: [
    'Plug in and get on with your evening.',
    'Leave charging to Wren so your car can be ready when you need it. See what each charge costs and how much you’re saving on fuel.',
  ],
  'solar-battery': [
    'Enjoy your sunshine after sunset.',
    'Let Autopilot manage your battery so more of the power you make can cover your evening at home. See how much your panels and battery have earned back together.',
  ],
  'solar-ev': [
    'See how far your sunshine takes you.',
    'Put more of your own solar power towards your driving. Leave the charging times to Wren and see what you’ve saved on fuel alongside your electricity savings.',
  ],
  'battery-ev': [
    'Charge the car. Keep power for home.',
    'Let Wren look after both charging schedules. Wake up with charge for the drive and the reserve you wanted for the house, without checking two apps before bed.',
  ],
  'solar-battery-ev': [
    'One less thing to check before bed.',
    'Leave your battery and car charging to Autopilot. Keep power for the house, have the car ready for the morning and see what your panels, battery and EV are saving you together.',
  ],
};

export function HomeBenefits(){
  const [selected, setSelected] = useState<string[]>(equipment.map(item=>item.id));
  const setup = equipment.filter(item=>selected.includes(item.id)).map(item=>item.id).join('-');
  const result = outcomes[setup as keyof typeof outcomes];
  function toggle(id:string){
    setSelected(current=>current.includes(id) ? current.filter(value=>value!==id) : [...current,id]);
  }
  return <section id="how" className="benefits wrap" aria-labelledby="home-title">
    <div className="intro">
      <h2 id="home-title">What do you have at home?</h2>
      <p>Pick one or more to see what Wren could do for you.</p>
    </div>
    <div className="equipment" role="group" aria-label="Your home energy setup">
      {equipment.map(({label,icon:Icon,id})=>
        <button key={id} className={id} type="button" onClick={()=>toggle(id)} aria-pressed={selected.includes(id)} aria-controls="benefit">
          <Icon aria-hidden="true"/>{label}<span><Check aria-hidden="true"/></span>
        </button>)}
    </div>
    <div className="outcome" id="benefit" aria-live="polite" aria-atomic="true">
      {result ? <div key={setup}><h3>{result[0]}</h3><p>{result[1]}</p></div> :
        <div><h3>Thinking of getting started?</h3><p>Choose the equipment you’re considering, or <a href="/wren-energy/blog/solar-panel-payback-calculator-uk/">estimate how long solar could take to pay for itself</a>.</p></div>}
    </div>
  </section>
}

export function Hosting(){
  return <section id="hosting" className="hosting wrap" aria-labelledby="hosting-title">
    <h2 id="hosting-title">In the cloud or in your home.</h2>
    <div className="hostingChoices">
      <div><Cloud aria-hidden="true"/><h3>Let us look after it</h3>
        <p>Choose cloud hosting and we’ll take care of running Wren. There’s no server for you to buy or maintain.</p></div>
      <div><Server aria-hidden="true"/><h3>Run it on your network</h3>
        <p>Prefer to host it yourself? Run Wren on a local server on your home network. You decide where it runs and when to update it.</p></div>
    </div>
  </section>
}
