import { useRef, useState, type FormEvent } from 'react';
import { Mail, CheckCircle2, LockKeyhole, X } from 'lucide-react';

export type Register = (input: {email:string; website:string; consent:string; source:string}) => Promise<'ok'|'invalid'|'unavailable'>;

export function Signup({register,source}: {register: Register; source:string}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [status,setStatus] = useState<'ready'|'sending'|Awaited<ReturnType<Register>>>('ready');
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (status==='sending') return;
    const form = new FormData(event.currentTarget);
    setStatus('sending');
    setStatus(await register({email:String(form.get('email')),website:String(form.get('website')),source,consent:'early-access-v1'}));
  }

  return <div className="signup" id="join" tabIndex={-1}>
    {status === 'ok' ? <div className="confirmed" role="status">
      <CheckCircle2 size={27}/><div><strong>You’re on the list.</strong><br/>We’ll email you when early access opens.</div>
    </div> : <form onSubmit={submit}>
      <label className="address"><Mail size={21} aria-hidden/>
        <input required name="email" type="email" id="email" aria-label="Email address" aria-describedby="notice" placeholder="Your email address" maxLength={254} autoComplete="email" />
      </label>
      <input name="website" className="trap" tabIndex={-1} autoComplete="off" aria-hidden="true" />
      <button type="submit" disabled={status==='sending'}>{status==='sending'?'Joining…':'Join the waitlist'}</button>
    </form>}
    {status==='invalid' && <p className="error" role="alert">Check your email address and try again.</p>}
    {status==='unavailable' && <p className="error" role="alert">We couldn’t confirm your signup. Please try again.</p>}
    <p className="notice" id="notice"><LockKeyhole size={14} aria-hidden/>Only Wren early access emails. <button type="button" onClick={()=>dialog.current?.showModal()}>Privacy</button></p>
    <dialog aria-labelledby="privacy-title" ref={dialog}>
      <button className="close" aria-label="Close privacy notice" onClick={()=>dialog.current?.close()}><X/></button>
      <h2 id="privacy-title">Wren waitlist privacy</h2>
      <p>When you join, you agree that Tom at Scruffy Hipster can email you about early access to Wren.</p>
      <p>We store your email address, signup time, signup page and consent version in a private Cloudflare database. We’ll remove your entry when the early access programme ends or when you ask. We don’t sell your details.</p>
      <p>To leave the list, correct your details or ask a question, email <a href="mailto:support@scruffyhipster.com">support@scruffyhipster.com</a>.</p>
    </dialog>
  </div>
}
