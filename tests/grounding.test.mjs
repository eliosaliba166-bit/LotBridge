import test from 'node:test';
import assert from 'node:assert/strict';
import {hasLocalRead,groundedDisplay} from '../grounding.js';
import {getBoard,resetBoard} from '../state.js';

test('only a successful local read permits model prose',()=>{
  const read={kind:'tool',tool:'website_check_pair',status:'ok',resultPreview:'{"eligible":false}'};
  assert.equal(hasLocalRead([read]),true);
  for(const change of [{status:'error'},{tool:'receiver'},{kind:'model_call'},{resultPreview:''},{resultPreview:'Error: failed'}])
    assert.equal(hasLocalRead([{...read,...change}]),false);
  assert.equal(hasLocalRead([]),false);
});

test('live display uses the original question and current records after a read',()=>{
  resetBoard();
  const read={kind:'tool',tool:'website_read_board',status:'ok',resultPreview:'{"allocated":9999}'};
  assert.equal(groundedDisplay(getBoard(),'How many cases are allocated?',[]).status,'unread');
  const checked=groundedDisplay(getBoard(),'How many cases are allocated?',[read]);
  assert.equal(checked.status,'verified');
  assert.match(checked.answer.answer,/104 of/);
  assert.doesNotMatch(checked.answer.answer,/9999/);
  assert.ok(checked.answer.sources.length);
  assert.equal(groundedDisplay(getBoard(),'Ship L-107 to R-03',[read]).status,'unsupported');
});
