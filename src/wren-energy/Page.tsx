import Home from './Home';
import Blog from './blog/page';
import BlogLayout from './blog/layout';
import Guide from './blog/Guide';
import { productName, shortName, productIcon } from './product';
import { origin, brand, Schema } from './seo';
import content from '../../content/wren-energy/pages.json';

export function Page({path}:{path:string}) {
  if (path === '/wren-energy/') {
    return <><Schema nodes={[
      {'@type':'WebSite',name:productName,alternateName:shortName,url:origin+'/',inLanguage:'en-GB',publisher:brand},
      {'@type':'SoftwareApplication',name:productName,alternateName:shortName,image:new URL(productIcon,origin).href,description:content.description,applicationCategory:'UtilitiesApplication',url:origin+'/',publisher:brand}
    ]}/><Home/></>;
  }
  const post=content.posts.find(p=>path==='/wren-energy/blog/'+p.slug+'/');
  if(!post && path!=='/wren-energy/blog/') throw new Error('Unknown Wren page');
  return <BlogLayout>{post ? <Guide post={post}/> : <Blog/>}</BlogLayout>;
}
