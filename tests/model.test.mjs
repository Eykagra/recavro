import test from 'node:test'
import assert from 'node:assert/strict'
import {isPlan,isBrief,defaults,totals,markdown} from '../model.mjs'

const brief={...defaults,description:'My cloud app'}
const list=['one','two']
const service={name:'Test',category:'Network',from:[0],low:5,high:12,usage:'some',role:'role',reason:'reason'}
const plan={title:'Sample',summary:'A test plan',assumptions:'light traffic',region:'Mumbai',tradeoff:'Some risk',
  services:[service,{...service,from:[1]},{...service,from:[1,2]}],security:list,practices:list,steps:list,savings:list}
test('brief checks',()=>{
  assert.ok(isBrief(brief))
  for(const patch of [{budget:'-2'},{scale:null},{region:'no'},{goal:'no'},{description:'     '},{description:'x'.repeat(3001)}]){
    assert.equal(isBrief({...brief,...patch}),false)
  }
})
test('validate graph references and charges',()=>{
  assert.ok(isPlan(plan))
  for(const patch of [{from:[3]},{from:[-1]},{from:['1']},{category:'invalid'},{low:-1},{low:15},{high:'99'},{name:''}]){
    assert.ok(!isPlan({...plan,services:[service,service,{...service,...patch}]}))
  }
  assert.ok(!isPlan({...plan,steps:[]}))
})
test('calculate and export consistent monthly totals',()=>{
  assert.deepEqual(totals(plan),[15,36])
  const md=markdown(plan,brief)
  for(const term of ['My cloud app','Mumbai','$15 – $36','Security checks','Deployment plan','Best practices','Incoming from: Users'])assert.ok(md.includes(term))
})
