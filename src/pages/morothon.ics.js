import d from '../../innhold/lop.json'
import {kalender} from '../kalender.mjs'
export function GET({site}){
 return new Response(kalender(d,new URL(import.meta.env.BASE_URL+'#lopsdagen',site).href),{headers:{'Content-Type':'text/calendar; charset=utf-8'}})
}
