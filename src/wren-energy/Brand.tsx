import { productIcon, productName, shortName } from './product';

export function Brand({home = false}:{home?:boolean}) {
  return <a className="brand" href={home ? '#top' : '/wren-energy/'} aria-label={productName}>
    <img alt="" src={productIcon} width={38} height={38}/>
    {shortName}
  </a>;
}
