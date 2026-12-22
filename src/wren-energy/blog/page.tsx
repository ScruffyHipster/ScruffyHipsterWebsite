import content from '../../../content/wren-energy/pages.json';
import { origin, brand, Schema } from '../seo';
import { Invite } from './Interactive';
import { Sun, BatteryCharging, ReceiptText } from 'lucide-react';
const {posts,blogTitle,blogDescription}=content;
export default function Blog() {
  return <main>
    <Schema nodes={[{'@type':'Blog',name:blogTitle,description:blogDescription,url:origin+'/blog/',publisher:brand,inLanguage:'en-GB',blogPost:posts.map(p=>({'@type':'BlogPosting',headline:p.title,url:origin+'/blog/'+p.slug+'/'}))}]}/>
    <div className="blogHead wrap"><div className="eyebrow">Wren blog</div><h1>Solar and battery guides</h1>
    <p>Make sense of your readings, check your bills and see what your system earns back.</p></div>
    <div className="postlist wrap">{posts.map((p,i)=>{
      const Icon=[Sun,ReceiptText,BatteryCharging][i] || Sun;
      return <a key={p.slug} href={'/wren-energy/blog/'+p.slug+'/'}><div className="art"><Icon strokeWidth={1.4} size={53}/></div><div><small>{p.topic}</small><h2>{p.title}</h2><p>{p.summary}</p></div></a>
    })}</div>
    <Invite path="/blog"/>
  </main>
}
