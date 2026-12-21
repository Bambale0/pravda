const seasons = ['winter','spring','summer','autumn']
const clock = new Intl.DateTimeFormat('en-GB', {
  timeZone: 'Europe/Moscow', month:'numeric', day:'numeric', hour:'numeric',
  minute:'numeric', hourCycle:'h23'
})
function local(input) {
  return Object.fromEntries(clock.formatToParts(inputDate(input))
    .filter(p=>p.type!=='literal').map(p=>[p.type, Number(p.value)]))
}
function inputDate(input) { return new Date(input ?? Date.now()) }
export function seasonAt(input) {
  return seasons[Math.floor((local(input).month % 12) / 3)]
}
export function phase(input) {
  const {hour, month} = local(input)
  const dayLength = [0,7,9,12,15,17,19,18,16,13,10,8,6][month]
  const delta = Math.abs(hour - 13)
  return delta <= dayLength/2 ? 'day' : delta <= dayLength/2 + 2 ? 'dusk' : 'night'
}
export function holiday(input) {
  const {month,day,hour,minute} = local(input)
  if (month===1 && day===1 && hour===0 && minute<15) return 'fireworks'
  return (month===12 && day>=20 || month===1 && day<=8) ? 'lights' : 'off'
}
export function precipitation(code) {
  if ([71,73,75,77,85,86].includes(code)) return 'snow'
  if ([51,53,55,56,57,61,63,65,66,67,80,81,82,95,96,99].includes(code)) return 'rain'
  if ([0,1,2,3,45,48].includes(code)) return 'clear'
  return null
}
export function settingsFor(mode, input, code) {
  const manual = seasons.includes(mode)
  const season = manual ? mode : seasonAt(input)
  return {season, phase:phase(input), effect:manual ? season : precipitation(code) ?? season,
    holiday:season==='winter' ? holiday(input) : 'off'}
}
