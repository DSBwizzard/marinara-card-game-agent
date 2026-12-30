import test from 'node:test'
import assert from 'node:assert/strict'
import {body,advance,shake,confine} from '../src/felt-physics.js'

test('rotated packs cannot hide their seal behind the bottom buttons',()=>{
  for(let i=0;i<72;i++){
    const b=body('pack',180,590,126,210)
    b.floor=512;b.a=i*Math.PI/36
    confine(b,360,640)
    for(const edge of [-.5,.5]){
      const y=b.y+b.w*edge*Math.sin(b.a)-b.h*.5*Math.cos(b.a)
      assert.ok(y>0&&y<b.floor)
    }
  }
})

test('glancing collisions spin a booster and transfer momentum to a chip',()=>{
  const a=body('pack',104,130,95,160),b=body('chip',189,174,24)
  a.vx=600
  advance([a,b],450,320,.1)
  assert.ok(b.vx>0)
  assert.ok(a.spin)
  for(let i=0;i<200;i++)advance([a,b],450,320,.025)
  for(const item of [a,b]){
    assert.ok(item.x>0&&item.x<450&&item.y>0&&item.y<320)
    assert.equal(item.vx,0);assert.equal(item.vy,0);assert.equal(item.spin,0)
  }
})
test('thrown chips rebound, and cards scatter away from a booster',()=>{
  const chip=body('chip',60,190,21)
  chip.vx=-600
  advance([chip],320,535,.12)
  assert.ok(chip.vx>0&&chip.x>10)
  const pack=body('pack',164,246,110,184),objects=[pack]
  for(let i=0;i<5;i++){
    const a=i*2*Math.PI/5,c=body('card',96,310,61,85)
    c.vx=560*Math.cos(a);c.vy=560*Math.sin(a)
    objects.push(c)
  }
  for(let i=0;i<180;i++)advance(objects,320,535,.016)
  assert.ok(Math.abs(pack.x-164)+Math.abs(pack.y-246)>5)
  for(const c of objects){
    assert.ok(c.x>0&&c.x<320&&c.y>0&&c.y<535)
    assert.ok(Number.isFinite(c.a))
  }
})
test('a throw and touch jitter never count as four sharp reversals',()=>{
  const read=shake()
  for(let i=1;i<=32;i++)assert.equal(read(8,i%2?1:-1,i*7,130),0)
  for(let i=0;i<6;i++)assert.equal(read(i%2?-80:80,0,700+i*380,130),0)
  for(let i=0;i<5;i++)assert.equal(read(0,i%2?-60:60,3700+i*90,130),i)
})
