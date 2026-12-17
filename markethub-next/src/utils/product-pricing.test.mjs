import assert from "node:assert/strict";
import test from "node:test";
import { formatCurrency, getProductPricing } from "./product-pricing.ts";

test("shows only the sale price when there is no original price", () => {
  assert.deepEqual(getProductPricing(199.9), {
    salePrice: 199.9,
    originalPrice: null,
    discountPercent: null,
  });
});

test("calculates and rounds a 10% discount", () => {
  assert.equal(getProductPricing(90, 100).discountPercent, 10);
});

test("calculates and rounds a 20% discount", () => {
  assert.equal(getProductPricing(199.9, 249.9).discountPercent, 20);
});

test("calculates a 50% discount", () => {
  assert.equal(getProductPricing(50, 100).discountPercent, 50);
});

test("recalculates when either price changes", () => {
  assert.equal(getProductPricing(80, 100).discountPercent, 20);
  assert.equal(getProductPricing(75, 100).discountPercent, 25);
  assert.equal(getProductPricing(75, 150).discountPercent, 50);
});

test("hides an invalid discount when the original price is not greater", () => {
  assert.equal(getProductPricing(100, 100).discountPercent, null);
  assert.equal(getProductPricing(100, 90).discountPercent, null);
});

test("formats prices using Brazilian currency conventions", () => {
  assert.equal(formatCurrency(199.9), "R$\u00a0199,90");
});
