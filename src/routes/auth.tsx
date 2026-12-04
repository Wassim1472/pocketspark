import { createFileRoute,useNavigate } from '@tanstack/react-router';
import { AccountDialog } from '@/components/pocketvault/account-dialog';
export const Route=createFileRoute('/auth')({head:()=>({meta:[{title:'PocketSpark — Back up your vault'},{name:'description',content:'Sign in securely to sync your PocketSpark savings and spending.'},{property:'og:title',content:'PocketSpark account backup'},{property:'og:description',content:'Keep your money habits safe across devices.'},{property:'og:type',content:'website'},{name:'twitter:card',content:'summary'}]}),component:Auth});
function Auth(){const navigate=useNavigate();return <div className="min-h-screen bg-background"><AccountDialog close={()=>{void navigate({to:'/'});}}/></div>;}
