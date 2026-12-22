import type { Register } from './Signup';

export const register: Register = async input => {
  try {
    const res = await fetch('https://solar-monitor-uk.scruffyhipster.chatgpt.site/api/waitlist', {method:'POST',credentials:'omit',headers:{'Content-Type':'application/json'},body:JSON.stringify(input),signal:AbortSignal.timeout(12000)});
    if (res.status===400) return 'invalid';
    const body = await res.json();
    return res.ok && body && typeof body === 'object' && 'joined' in body && body.joined===true ? 'ok' : 'unavailable';
  } catch { return 'unavailable'; }
};
