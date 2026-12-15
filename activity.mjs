// Capture GitHub's public calendar as an offline fallback.
import {readFile,writeFile} from 'node:fs/promises'
const html=process.argv[2]?await readFile(process.argv[2],'utf8'):await (await fetch('https://github.com/users/Kripex1/contributions')).text()
const tips=new Map([...html.matchAll(/for="(contribution-day-component-[\d-]+)"[^>]*>(No|[\d,]+) contribution/g)].map(m=>[m[1],Number(m[2].replaceAll(',',''))||0]))
const days=[...html.matchAll(/data-date="([\d-]+)" id="(contribution-day-component-[\d-]+)" data-level="(\d)"/g)].map(m=>[m[1],tips.get(m[2]),Number(m[3])]).sort()
if(days.length<360||days.some(d=>d[1]===undefined))throw Error('Incomplete GitHub calendar')
await writeFile('activity.js','window.calendarSnapshot='+JSON.stringify(days)+';\n')
console.log(days.length,days.at(-1),days.reduce((sum,d)=>sum+d[1],0))
