'use strict';

var test = require('node:test');
var assert = require('node:assert/strict');
var inventory = require('../lib/inventory');
var orders = require('../lib/orders');

test('inventory.check accepts exactly the remaining sellable quantity and rejects more', function () {
  var products = [{ id: 1, name: 'Rice', stock: 4, reserved: 3 }];

  assert.deepEqual(inventory.check(products, [{ id: 1, qty: 1 }]), { ok: true });
  assert.equal(inventory.check(products, [{ id: 1, qty: 2 }]).ok, false);
});

test('orders.cancel restores reserved-order stock exactly once', function () {
  var product = { id: 8, sku: 'RICE', name: 'Rice', hsn: '1006', price: 50, stock: 5, reserved: 2 };
  var items = [{ id: 8, sku: 'RICE', name: 'Rice', hsn: '1006', price: 50, qty: 2 }];
  var db = {
    products: [product],
    orders: [{ id: 41, status: 'pending', paymentMode: 'cash', items: items, total: 100 }]
  };

  inventory.reserve(db.products, items);
  assert.equal(product.stock, 3);
  assert.equal(orders.cancel(db, 41, 'Customer changed mind').ok, true);
  assert.equal(product.stock, 5);
  assert.equal(product.reserved, 2);
  assert.equal(orders.cancel(db, 41, 'Retry').ok, false);
  assert.equal(product.stock, 5);
});

test('CURRENT BEHAVIOUR: inventory.check rejects qty 2 but accepts qty 0 with one unit sellable', function () {
  var products = [{ id: 1, name: 'Tea', stock: 1 }];

  assert.equal(inventory.check(products, [{ id: 1, qty: 2 }]).ok, false);
  assert.deepEqual(inventory.check(products, [{ id: 1, qty: 0 }]), { ok: true });
});

