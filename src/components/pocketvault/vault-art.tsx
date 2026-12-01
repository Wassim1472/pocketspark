import { motion, useReducedMotion } from 'framer-motion';
export function VaultArt({ stage = 'starter' }: { stage?: string }) {
 const reduced = useReducedMotion();
 return <motion.svg className="vault-art" data-stage={stage} viewBox="0 0 200 190" role="img" aria-label={`${stage} savings vault with golden coins`} animate={reduced ? {} : { y: [0, -4, 0] }} transition={{ duration: 5, repeat: Infinity, ease: 'easeInOut' }}>
 {stage === 'sovereign' && <g><path className="vault-metal" d="M42 47V19l18 12 16-20 17 21 18-12v34Z" /><path className="vault-coin" d="M44 47h67v8H44Z" /></g>}
 <ellipse className="vault-dark" cx="106" cy="172" rx="75" ry="12" opacity=".45" />
 <path className="vault-side" d="M153 51 180 70 180 145 153 167Z" />
 <path className="vault-top" d="M35 51 63 33 180 70 153 88Z" />
 <path className="vault-front" d="M35 51 153 88 153 167 35 129Z" />
 <path className="vault-line" strokeWidth="1.4" d="m43 64 101 32v58L43 121Z" />
 {['titanium', 'gold', 'sovereign'].includes(stage) && <g className="vault-line" strokeWidth="4"><path d="m40 57 0 69M147 93v65M157 87v68" /></g>}
 {['gold', 'sovereign'].includes(stage) && <path className="vault-coin" d="m59 62 17 5v10l-17-5Zm62 20 17 5v10l-17-5Z" />}
 <path className="vault-dark" d="m49 73 86 28v46l-86-27Z" />
 <path className="vault-line" d="m54 79 76 24v36l-76-23Z" />
 <ellipse className="vault-metal" cx="94" cy="110" rx="20" ry="24" transform="rotate(-20 94 110)" />
 <ellipse className="vault-dark" cx="94" cy="110" rx="15" ry="19" transform="rotate(-20 94 110)" />
 <g className="vault-line" strokeWidth="3.3" strokeLinecap="round"><path d="m94 97 0 26M84 102l20 15m-20-1 20-11" /></g>
 <ellipse className="vault-metal" cx="94" cy="110" rx="5" ry="6" />
 <path className="vault-metal" d="m48 75 4 1v14l-4-1Zm0 30 4 1v13l-4-1Z" />
 <path className="vault-dark" d="m37 129 10 3v7l-10-3Zm103 33 10 3v7l-10-3Z" />
 <path className="vault-dark" d="m81 49 42 13-6 4-42-13Z" />
 <g transform="translate(78 16) rotate(-17)"><ellipse className="vault-coin" cx="15" cy="12" rx="13" ry="15" /><ellipse className="vault-coin-line" cx="15" cy="12" rx="9" ry="11" strokeWidth="1.3" /><path className="vault-coin-line" d="M18 7c-8-4-10 6-3 6s4 9-4 5m4-14v17" strokeWidth="1.5" /></g>
 <g transform="translate(139 133)"><ellipse className="vault-coin" cx="15" cy="25" rx="19" ry="7" /><ellipse className="vault-coin-line" cx="15" cy="22" rx="19" ry="7" /><ellipse className="vault-coin" cx="12" cy="17" rx="19" ry="7" /><ellipse className="vault-coin-line" cx="12" cy="14" rx="19" ry="7" /><ellipse className="vault-coin" cx="16" cy="9" rx="19" ry="7" /><ellipse className="vault-coin-line" cx="16" cy="6" rx="19" ry="7" /></g>
 <path className="vault-metal" d="m170 29 2-7 2 7 7 2-7 2-2 7-2-7-7-2ZM27 94l1-5 2 5 5 2-5 1-2 5-1-5-5-1Z" />
 </motion.svg>;
}
