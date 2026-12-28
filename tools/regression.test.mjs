import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';

// Use the production functions with deterministic data and no browser storage.
const source = readFileSync(new URL('../app.js', import.meta.url), 'utf8');
const between = (start, end) => source.slice(source.indexOf(start), source.indexOf(end, source.indexOf(start)));
const {mergeEdit, computeSettlement, calcExpenseMetrics, invalidCharge} = runInNewContext([
  between('const CURRENCY_META =', '  };') + '  };',
  between('const same =', 'function snapshot'),
  between('function mergeEdit', 'function warnUnsaved'),
  between('function calcExpenseMetrics', '/* Helpers */'),
  between('function invalidCharge', 'function renderReceiptPreview'),
  '({mergeEdit, computeSettlement, calcExpenseMetrics, invalidCharge})'
].join('\n'), {state: runtime(), el: id => fields[id]});
function runtime() {
  return {members:[{id:'payer'},{id:'other'}], rates:{JPY:0.215}, form:{useCard:false},
    expenses:[{currency:'JPY',amount:5,payer:'payer',participants:['other']}]};
}
const fields = {};
test('one dollar is a transfer and never counts as settled', () => {
  const {balances, transfers} = computeSettlement();
  assert.equal(transfers.length,1);
  assert.equal(transfers[0].amount,1);
  assert.equal(balances[0].net,1);
  assert.equal(balances[1].net,-1);
});
test('tax-inclusive price, card and TWD rounding', () => {
  for (const [currency, amount, expected] of [['JPY',6600,1271],['KRW',11000,231],['EUR',112,3428],['USD',108,3172]]) {
    const m = calcExpenseMetrics({currency,amount,taxMode:'taxfree10',useCard:true,cardReward:3,cardFee:1.5});
    assert.equal(m.netTwd,expected,currency);
  }
});
test('invalid inputs are not valid ledger charges', () => {
  for (const value of ['','0','-1','1e30','x','1,000.00','6600.25']) {
    fields.expAmount = {value,valueAsNumber:Number(value),validity:{valid:true},id:'expAmount'};
    assert.equal(!invalidCharge(), value === '6600.25');
  }
});
test('independent additions and a deletion survive reconciliation', () => {
  const old = {id:'old'}, a = {id:'A'}, b = {id:'B'};
  const result = mergeEdit([old],[a,old],[b],'expenses');
  assert.equal(result.length,2);
  assert.ok(result.some(x => x.id === 'A') && result.some(x => x.id === 'B'));
});
test('conflicting edits and deleted record edits cannot silently replace saved data', () => {
  const entry = amount => [{id:'e',amount}];
  for (const other of [[],entry(3)]) assert.throws(() => mergeEdit(entry(1),entry(2),other,'expenses'),/Conflicting/);
});
