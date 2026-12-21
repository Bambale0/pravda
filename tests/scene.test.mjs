import test from 'node:test'
import assert from 'node:assert/strict'
import {seasonAt, precipitation, phase, settingsFor, holiday} from '../public/calendar.mjs'

test('season boundary follows Moscow midnight and covers all months',()=>{
  assert.equal(seasonAt('2026-02-28T20:59Z'),'winter')
  assert.equal(seasonAt('2026-02-28T21:00Z'),'spring')
  for(const [month,s] of ['winter','winter','spring','spring','spring','summer','summer','summer','autumn','autumn','autumn','winter'].entries()){
    assert.equal(seasonAt(Date.UTC(2026,month,12)),s)
  }
})
test('real weather only applies during calendar mode',()=>{
  assert.equal(precipitation(63),'rain')
  assert.equal(precipitation(85),'snow')
  assert.equal(precipitation(0),'clear')
  assert.equal(precipitation(null),null)
  assert.equal(precipitation(999),null)
  assert.equal(settingsFor('summer',Date.UTC(2026,11,1),71).effect,'summer')
  assert.equal(settingsFor('auto',Date.UTC(2026,11,1),63).effect,'rain')
  assert.equal(settingsFor('auto',Date.UTC(2026,11,1),null).effect,'winter')
})
test('December festivities, new year and quiet hours',()=>{
  assert.equal(holiday('2026-12-31T21:05Z'),'fireworks')
  assert.equal(holiday('2026-12-20T16:00Z'),'lights')
  assert.equal(holiday('2026-08-01T10:00Z'),'off')
  assert.equal(phase('2026-07-12T10:00Z'),'day')
  assert.equal(phase('2026-12-20T20:00Z'),'night')
})
