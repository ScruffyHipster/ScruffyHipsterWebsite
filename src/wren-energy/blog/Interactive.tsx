import { useState } from 'react';
import { Signup } from '../waitlist/Signup';
import { register } from '../waitlist/browser';

export function Invite({path}:{path:string}) {
  return <section className="invite">
    <h2>Put your energy on autopilot with Wren.</h2>
    <p>Spend less time managing your energy and see what you save. <a href="/wren-energy/#how">Explore the benefits for your home</a> or join the UK waitlist.</p>
    <Signup source={path} register={register}/>
  </section>
}

function simplePayback(values:string[]) {
  if(values.some(v=>!/^\d{1,8}(\.\d{1,2})?$/.test(v.trim()))) return 'Enter all four amounts in pounds. Use 0 for no income or cost.';
  const [cost,baseline,paid,credit]=values.map(Number);
  if(cost===0) return 'Enter the installation cost to see your payback period.';
  const benefit=baseline-paid+credit;
  if(benefit<=0) return 'There’s no payback at these rates. Check the period and export credit.';
  const years=cost/benefit;
  return (years<0.1?'Under 0.1':'About '+years.toLocaleString('en-GB',{maximumFractionDigits:1}))+' years at '+benefit.toLocaleString('en-GB',{style:'currency',currency:'GBP',minimumFractionDigits:0,maximumFractionDigits:2})+' a year';
}
export function Calculator() {
  const [values,setValues]=useState(['10800','1530','660','210']);
  return <div className="calculator">
    <h2>Estimate your payback period</h2>
    <p>Replace these example figures with your own. Your figures stay in this browser.</p>
    {['Upfront cost after grants','Annual bill without solar (estimated)','Actual annual bill before export credits','Annual export income'].map((label,i)=>
      <label key={label}>{label}<span>£<input inputMode="decimal" maxLength={11} value={values[i]} onChange={e=>setValues(values.map((v,n)=>i===n?e.target.value:v))}/></span></label>)}
    <output aria-live="polite">{simplePayback(values)}</output>
  </div>
}
