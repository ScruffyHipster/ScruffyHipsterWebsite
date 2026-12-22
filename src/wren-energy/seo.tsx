export const origin = 'https://scruffyhipster.com/wren-energy';
export const imageUrl = 'https://scruffyhipster.com/assets/wren-energy/solar.webp';
export const brand = { '@type':'Organization', name:'Scruffy Hipster', url:'https://scruffyhipster.com/' };

export function Schema({nodes}:{nodes:object[]}) {
  return <script type="application/ld+json" dangerouslySetInnerHTML={{__html: JSON.stringify({'@context':'https://schema.org','@graph':nodes}).replace(/</g,'\\u003c')}}/>;
}
