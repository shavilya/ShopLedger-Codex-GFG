'use strict';

var test = require('node:test');
var assert = require('node:assert/strict');
var invoice = require('../lib/invoice');
var pricing = require('../lib/pricing');

var cases = [
  {
    name: 'CURRENT BEHAVIOUR: order 1001 mixed 5% and 12% slabs without coupon',
    order: {
      id: 1001,
      coupon: '',
      items: [
        { id: 1, name: 'Rice', sku: 'RICE', hsn: '1006', price: 100, qty: 10, gstRate: 5 },
        { id: 2, name: 'Ghee', sku: 'GHEE', hsn: '0405', price: 100, qty: 5, gstRate: 12 }
      ]
    },
    expected: { subtotal: 1500, discount: 0, tax: 110, cgst: 55, sgst: 55, total: 1610, gst: [5, 12] }
  },
  {
    name: 'CURRENT BEHAVIOUR: order 1002 applies SAVE10 to a mixed slab order',
    order: {
      id: 1002,
      coupon: 'SAVE10',
      items: [
        { id: 3, name: 'Rice', sku: 'RICE', hsn: '1006', price: 100, qty: 6, gstRate: 5 },
        { id: 4, name: 'Ghee', sku: 'GHEE', hsn: '0405', price: 100, qty: 5, gstRate: 12 }
      ]
    },
    expected: { subtotal: 1100, discount: 110, tax: 81, cgst: 40.5, sgst: 40.5, total: 1071, gst: [5, 12] }
  },
  {
    name: 'CURRENT BEHAVIOUR: order 1004 SAVE10 on ₹2,240 applies the ₹150 cap',
    order: {
      id: 1004,
      coupon: 'SAVE10',
      items: [
        { id: 5, name: 'Rice', sku: 'RICE', hsn: '1006', price: 100, qty: 12, gstRate: 5 },
        { id: 6, name: 'Ghee', sku: 'GHEE', hsn: '0405', price: 80, qty: 13, gstRate: 12 }
      ]
    },
    expected: { subtotal: 2240, discount: 150, tax: 172.42, cgst: 86.21, sgst: 86.21, total: 2262.42, gst: [5, 12] }
  },
  {
    name: 'CURRENT BEHAVIOUR: order 1008 all 18% slab without coupon',
    order: {
      id: 1008,
      coupon: '',
      items: [
        { id: 7, name: 'Tea', sku: 'TEA', hsn: '0902', price: 100, qty: 10, gstRate: 18 }
      ]
    },
    expected: { subtotal: 1000, discount: 0, tax: 180, cgst: 90, sgst: 90, total: 1180, gst: [18] }
  }
];

cases.forEach(function (entry) {
  test(entry.name, function () {
    var actual = invoice.computeInvoiceFigures(entry.order);
    var checkout = pricing.computeTotals(entry.order.items, entry.order.coupon);
    assert.ok(checkout.total >= 0);
    assert.deepEqual({
      subtotal: actual.subtotal,
      discount: actual.discount,
      tax: actual.tax,
      cgst: actual.cgst,
      sgst: actual.sgst,
      total: actual.total,
      gst: actual.rows.map(function (row) { return row.gstPercent; })
    }, entry.expected);
  });
});

test('Invoice matches checkout subtotal, capped discount, per-line GST, and total', function () {
  cases.forEach(function (entry) {
    var actual = invoice.computeInvoiceFigures(entry.order);
    var checkout = pricing.computeTotals(entry.order.items, entry.order.coupon);

    assert.equal(actual.subtotal, checkout.subtotal, entry.order.id + ' subtotal');
    assert.equal(actual.discount, checkout.discount, entry.order.id + ' discount');
    assert.equal(actual.tax, checkout.tax, entry.order.id + ' GST');
    assert.equal(actual.cgst, checkout.cgst, entry.order.id + ' CGST');
    assert.equal(actual.sgst, checkout.sgst, entry.order.id + ' SGST');
    assert.equal(actual.total, checkout.total, entry.order.id + ' total');
    assert.deepEqual(actual.rows.map(function (row) { return row.lineTax; }), checkout.lines.map(function (line) { return line.tax; }), entry.order.id + ' line GST');
  });
});
