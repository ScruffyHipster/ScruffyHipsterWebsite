
import {origin, brand, Schema, imageUrl} from '../seo';
import content from '../../../content/wren-energy/pages.json';
const { posts } = content;
import {Calculator, Invite} from './Interactive';

function Payback() {
  return <>
    <p>Divide your installation cost by the amount your system earns back each year. Include both the electricity you avoided buying and the money you received for exports. In the example below, £10,800 divided by £1,080 a year gives a simple payback period of ten years.</p>
    <Calculator/>
    <h2>Where to find the four figures</h2>
    <p><strong>Upfront cost.</strong> Use the amount you paid for the panels, inverter, battery and installation after grants. If you added a battery later, keep a separate record of the date and cost. The combined system has only been operating since that date.</p>
    <p><strong>Estimated bill without solar.</strong> Find total household electricity use for a full year in your monitoring app. Use the cost of buying that electricity at the rates you would otherwise have paid. On a flat rate, 6,120 kWh at an illustrative 25p per kWh costs £1,530. On a time-of-use tariff, use the rate at the time you used the power. Exclude electricity used only to charge the battery from this hypothetical household demand.</p>
    <p><strong>Actual bill.</strong> Add up the charges for electricity you imported, including any overnight charging. Use the same period and the same approach to standing charges on both sides. If the standing charge is unchanged you can leave it out of both. Direct Debit payments can include adjustments to your account balance, so use the energy charges on your statements.</p>
    <p><strong>Export income.</strong> Add the export credits for the year. If your statement shows £450 after a £210 export credit, enter £660 as the actual bill and £210 as income. Entering £450 and adding the credit again would overstate your savings by £210.</p>
    <h2>What could move the break-even date?</h2>
    <p>Try changing the annual bill from £660 to £840. The estimated benefit falls to £900 a year and payback moves from ten years to twelve. A single sunny summer month can give a misleading result if you multiply it by twelve.</p>
    <p>This simple estimate holds tariffs and generation steady. It leaves out finance costs, maintenance, component replacements and changes in output. The <a href="https://energysavingtrust.org.uk/advice/solar-panels/">Energy Saving Trust guide to solar panels</a> explains how location, usage and export payments affect savings.</p>
  </>;
}

function Meter() {
  return <>
    <p>Start with two export readings for exactly the same dates. The number of units your roof generated is usually a different figure from the number that reached the grid. Your house and battery may have used some of that electricity first.</p>
    <h2>Compare the same measurement</h2>
    <p>In FoxESS, find the energy sent to the grid over the period. Look for a total in kWh. A live reading in kW only describes one moment. On your Octopus statement, look for the export section and its opening and closing readings. Your import reading is a separate counter.</p>
    <p>If the export section is missing, check whether your export tariff had started by the date in question. Octopus explains how to find your <a href="https://octopus.energy/help-and-faqs/articles/what-is-an-mpan/">export MPAN</a> and when payments start in its <a href="https://octopus.energy/policies/export-tariffs-terms-conditions/">export tariff terms</a>.</p>
    <h2>Check a real billing period</h2>
    <p>Imagine your statement covers 5 May to 4 June. FoxESS is showing the calendar month of May. Even if both readings are accurate, those periods include different days. Select the matching dates before comparing totals.</p>
    <blockquote>Opening export reading 1,442 kWh<br/>Closing export reading 1,623 kWh<br/><strong>Metered export 181 kWh</strong></blockquote>
    <p>If the inverter shows 184 kWh for those dates, the difference to investigate is 3 kWh. At an example flat rate of 12p that represents 36p. With a variable rate, check each interval against its own price.</p>
    <h2>Check the meter before changing anything</h2>
    <p>Use the <a href="https://octopus.energy/blog/how-to-take-a-meter-reading/">Octopus meter guide</a> to find the export register for your model. Record it at the same time on two consecutive days and compare the difference with the same period in FoxESS. Check for gaps in either set of readings.</p>
    <p>Octopus explains in its <a href="https://octopus.energy/blog/outgoing-faqs/">Outgoing FAQ</a> how sensor placement can affect inverter readings. If your statement disagrees with the export meter, send the supplier the dated readings. If those agree but FoxESS continues to differ, ask your installer to check the monitoring setup.</p>
  </>;
}

function Battery() {
  return <>
    <p>Compare the export payment you’d give up now with the cost of electricity the battery would save you later. The important price is the one you’d pay when the battery discharges. Your highest tariff rate can be a poor guide if the battery usually lasts well beyond that period.</p>
    <h2>What is one spare kWh worth?</h2>
    <p>Suppose the panels have produced 1 kWh more than the house needs. Your export rate is 12p. For this example, the battery returns 0.9 kWh to the house for each 1 kWh stored. Use your own rates and system efficiency when comparing options.</p>
    <table><caption>Illustrative value of 1 kWh of surplus solar</caption><thead><tr><th>What happens next</th><th>Value</th></tr></thead><tbody>
      <tr><td>Export at 12p per kWh</td><td>12p</td></tr>
      <tr><td>Replace an evening import at 28p</td><td>25.2p</td></tr>
      <tr><td>Replace an overnight import at 8p</td><td>7.2p</td></tr>
    </tbody></table>
    <p>In the evening example, storing the energy is worth 13.2p more than exporting. In the overnight example, exporting is worth 4.8p more. Both comparisons exclude battery wear.</p>
    <h2>Find your own break-even rate</h2>
    <p>Divide your export rate by the fraction of energy the battery returns. With these example figures, 12p divided by 0.9 gives about 13.3p per kWh. Above that import price, using the stored electricity to replace a grid purchase is worth more, assuming the battery has room and you use the energy.</p>
    <h2>Check what happened last night</h2>
    <p>Find a day when the battery filled. Look at its charge level before the next cheap period and check when the house bought electricity. If the battery still had plenty left, one more stored unit may have displaced little or no peak-rate electricity.</p>
    <p>The <a href="https://energysavingtrust.org.uk/advice/battery-storage/">Energy Saving Trust battery guide</a> explains storage losses and time-of-use tariffs. Check your own supplier’s terms before assuming a particular export payment. To see the effect on your installation, use a full year of bills in the payback calculator below.</p>
  </>;
}
const articles:Record<string,typeof Payback> = {
  'solar-panel-payback-calculator-uk':Payback,
  'foxess-export-octopus-bill':Meter,
  'store-or-export-solar-electricity':Battery
};
export default function Guide({post}:{post:typeof posts[number]}){
  const Body=articles[post.slug];
  const path='/blog/'+post.slug+'/';
  return <main>
    <Schema nodes={[
      {'@type':'BlogPosting',mainEntityOfPage:origin+path,url:origin+path,headline:post.title,image:imageUrl,description:post.description,datePublished:post.date,author:brand,publisher:brand,inLanguage:'en-GB'},
      {'@type':'BreadcrumbList',itemListElement:['Wren','Blog',post.title].map((name,i)=>({'@type':'ListItem',position:i+1,name,item:origin+['/','/blog/',path][i]}))}
    ]}/>
    <article className="reading wrap">
      <div className="crumb"><a href="/wren-energy/">Wren</a> / <a href="/wren-energy/blog/">Blog</a> / {post.topic}</div>
      <h1>{post.title}</h1>
      <p className="byline">By <a href="https://scruffyhipster.com">Scruffy Hipster</a> · <time dateTime={post.date}>{new Date(post.date).toLocaleDateString('en-GB',{day:'numeric',month:'long',year:'numeric',timeZone:'UTC'})}</time></p>
      <Body/>
      <aside><h2>Related guides</h2>{posts.filter(p=>p!==post).map(p=><a key={p.slug} href={'/wren-energy/blog/'+p.slug+'/'}>{p.title}</a>)}</aside>
    </article>
    <Invite path={path.slice(0,-1)}/>
  </main>;
}
