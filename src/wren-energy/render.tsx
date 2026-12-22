import { renderToStaticMarkup, renderToString } from 'react-dom/server';
import { Page } from './Page';
import { productName, productIcon } from './product';
import { imageUrl } from './seo';

type Route = {path:string; title:string; description:string; date?:string};
export function render(route:Route, site:string, script:string, css:string){
  const {title,description,path,date}=route;
  const head = renderToStaticMarkup(<head>
    <meta charSet="UTF-8"/>
    <meta name="viewport" content="width=device-width,initial-scale=1"/>
    <title>{title}</title>
    <meta name="description" content={description}/>
    <meta name="robots" content="index,follow"/>
    <link rel="icon" type="image/svg+xml" href={productIcon}/>
    <link rel="canonical" href={site+path}/>
    <meta property="og:title" content={title}/>
    <meta property="og:description" content={description}/>
    <meta property="og:type" content={date?'article':'website'}/>
    {date && <meta property="article:published_time" content={date}/>}
    <meta property="og:url" content={site+path}/>
    <meta property="og:site_name" content={productName}/>
    <meta property="og:locale" content="en_GB"/>
    <meta property="og:image" content={imageUrl}/>
    <meta name="twitter:card" content="summary_large_image"/>
    <link rel="stylesheet" href={css}/>
    <script type="module" src={script}></script>
  </head>);
  const html = renderToString(<div id="wren" data-path={path}><Page path={path}/></div>);
  return '<!DOCTYPE html><html lang="en-GB">'+head+'<body>'+html+'</body></html>';
}
