'use strict';

var test = require('node:test');
var assert = require('node:assert/strict');
var orders = require('../lib/orders');
var dates = require('../lib/dates');
var ledger = require('../lib/ledger');

function makeCustomerDb() {
  return {
    customers: [{
      id: 7,
      name: 'Meera',
      openingBalance: 0,
      totalBilled: 2432.01,
      totalSettled: 1200
    }],
    settlements: [],
    nextSettlementId: 1
  };
}

var mixedDateDb = {
  orders: [
    { id: 1, date: '15/03/2022' },
    { id: 2, date: '30/01/2022' },
    { id: 3, date: '28/12/2021' }
  ]
};

test('FIXED BEHAVIOUR: orders.list sorts mixed DD/MM/YYYY dates newest first', function () {
  assert.deepEqual(orders.list(mixedDateDb).map(function (order) { return order.date; }), [
    '15/03/2022', '30/01/2022', '28/12/2021'
  ]);
});

test('FIXED BEHAVIOUR: orders.list filters picker date range against DD/MM/YYYY orders', function () {
  var filtered = orders.list(mixedDateDb, { from: '2022-01-01', to: '2022-02-28' });
  assert.deepEqual(filtered.map(function (order) { return order.date; }), [
    '30/01/2022'
  ]);
});

test('FIXED BEHAVIOUR: normalizeDateKey returns sortable ISO date keys', function () {
  assert.equal(dates.normalizeDateKey('2022-03-15'), '2022-03-15');
  assert.equal(dates.normalizeDateKey(' 15/03/2022 '), '2022-03-15');
  assert.equal(dates.normalizeDateKey('2022-3'), '2022-3');
  assert.equal(dates.normalizeDateKey(''), '');
});

test('CURRENT BEHAVIOUR: numeric settlement 500 reduces Meera balance to 732.01', function () {
  var db = makeCustomerDb();
  var result = ledger.recordSettlement(db, 7, 500, 'cash');

  assert.equal(result.ok, true);
  assert.equal(result.customer.totalSettled, 1700);
  assert.equal(result.customer.balance, 732.01);
  assert.equal(result.settlement.amount, 500);
});

test('FIXED BEHAVIOUR: string settlement is added numerically to Meera account', function () {
  var db = makeCustomerDb();
  var result = ledger.recordSettlement(db, 7, '500', 'cash');

  assert.equal(result.ok, true);
  assert.equal(result.customer.totalSettled, 1700);
  assert.equal(result.customer.balance, 732.01);
  assert.equal(result.settlement.amount, 500);
});

test('CURRENT BEHAVIOUR: zero and negative settlements are rejected without ledger changes', function () {
  [0, -5].forEach(function (amount) {
    var db = makeCustomerDb();
    var result = ledger.recordSettlement(db, 7, amount, 'cash');

    assert.equal(result.ok, false);
    assert.equal(result.error, 'Settlement amount must be greater than zero');
    assert.equal(db.customers[0].totalSettled, 1200);
    assert.equal(db.settlements.length, 0);
  });
});

test('FIXED BEHAVIOUR: non-numeric settlement is rejected without ledger changes', function () {
  var db = makeCustomerDb();
  var result = ledger.recordSettlement(db, 7, 'not-a-number', 'cash');

  assert.equal(result.ok, false);
  assert.equal(result.error, 'Settlement amount must be greater than zero');
  assert.equal(result.customer, undefined);
  assert.equal(db.customers[0].totalSettled, 1200);
  assert.equal(db.settlements.length, 0);
});

test('orders.list sorts real dates newest first and filters the requested date range', function () {
  assert.deepEqual(orders.list(mixedDateDb).map(function (order) { return order.date; }), [
    '15/03/2022', '30/01/2022', '28/12/2021'
  ]);

  var filtered = orders.list(mixedDateDb, { from: '2022-01-01', to: '2022-02-28' });
  assert.deepEqual(filtered.map(function (order) { return order.date; }), ['30/01/2022']);
});

test('settlement converts numeric strings and rejects invalid amounts', function () {
  var db = makeCustomerDb();
  var result = ledger.recordSettlement(db, 7, '500', 'cash');

  assert.equal(result.ok, true);
  assert.equal(result.customer.totalSettled, 1700);
  assert.equal(result.customer.balance, 732.01);
  assert.equal(result.settlement.amount, 500);

  [0, -5, 'not-a-number'].forEach(function (amount) {
    var invalidDb = makeCustomerDb();
    var invalidResult = ledger.recordSettlement(invalidDb, 7, amount, 'cash');

    assert.equal(invalidResult.ok, false);
    assert.equal(invalidDb.customers[0].totalSettled, 1200);
    assert.equal(invalidDb.customers[0].balance, undefined);
    assert.equal(invalidDb.settlements.length, 0);
  });
});
