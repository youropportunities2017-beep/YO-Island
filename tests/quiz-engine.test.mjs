import {test} from 'node:test';
import assert from 'node:assert/strict';
import '../js/quiz-engine.js';
const q=globalThis.YOQuiz;
test('quiz scoring and immutable answer history',()=>{
 for(const id of [17,18]){
  const quiz=q.get(id);let a=q.normalize(id,[]);assert.ok(a.every(x=>x===null));
  assert.equal(q.result(id,a).answered,0);
  a=q.answer(id,a,0,quiz.questions[0].correct);assert.equal(q.result(id,a).correct,1);
  const before=a.slice();assert.deepEqual(q.answer(id,a,0,(a[0]+1)%3),before);
  assert.deepEqual(q.answer(id,a,1,99),before);
  for(let i=1;i<a.length;i++)a=q.answer(id,a,i,quiz.questions[i].correct);
  assert.equal(q.result(id,a).correct,a.length);
 }
 assert.equal(q.get(19),null);
});
