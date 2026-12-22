import { Brand } from '../Brand';

export default function BlogLayout({children}:{children:React.ReactNode}){
 return <div className="editorial">
   <div className="bar"><header className="wrap">
     <Brand/>
     <nav aria-label="Main"><a href="/wren-energy/#how">Your setup</a><a href="/wren-energy/blog/">Blog</a><a className="cta" href="#join">Join the waitlist</a></nav>
   </header></div>
   {children}
   <footer className="wrap"><Brand/><a href="/wren-energy/blog/">All guides</a><a href="mailto:support@scruffyhipster.com">Contact</a></footer>
 </div>
}
