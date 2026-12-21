import pantalla from './pantalla'
export const dynamic='force-dynamic'
export function GET(){
 return new Response(pantalla,{headers:{
   'Content-Type':'text/html; charset=utf-8',
   'X-Content-Type-Options':'nosniff',
   'Referrer-Policy':'same-origin',
   'Cache-Control':'private, no-store'
 }})
}
