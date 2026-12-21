import {test} from 'node:test'
import assert from 'node:assert/strict'
import {stride, route, FPS, FRAMES} from '../public/fox.mjs'

test('five second run sampled at 30 fps, out and back',()=>{
  assert.equal(FPS,30)
  assert.equal(FRAMES,150)
  assert.equal(route(0).distance,0)
  assert.equal(route(75).distance,1)
  assert.equal(route(FRAMES).distance,0)
  assert.equal(route(0).activity,0)
  assert.equal(route(FRAMES).activity,0)
  assert.ok(new Set(Array.from({length:150},(_,i)=>route(i).distance)).size>100)
})
test('planted paws stay on the ground and compensate for world motion',()=>{
  const length=305
  for (const phase of [0,.5]){
    for (let i=0;i<36;i++){
      const a=stride(i/100+phase,phase,length)
      const b=stride((i+1)/100+phase,phase,length)
      assert.equal(a.lift,0)
      assert.ok(Math.abs((a.x-b.x)-length/100)<.001)
    }
  }
  assert.ok(stride(.69,0,length).lift>30)
})
