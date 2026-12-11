import test from 'node:test';
import assert from 'node:assert/strict';
import {
  calculateConfiguredPrice,
  formatUkrainianPrice,
  getShortestCarouselOffset,
  addOrIncrementCartItem,
  updateCartItemQuantity,
  calculateCartTotals,
  validateCheckoutForm,
  type CartItem,
} from './storeLogic';

test('calculateConfiguredPrice sums base price with material and color deltas', () => {
  assert.equal(calculateConfiguredPrice(54000, 12000, 3500), 69500);
  assert.equal(calculateConfiguredPrice(38500, 0, 0), 38500);
});

test('formatUkrainianPrice formats with non-breaking thousands separator and hryvnia symbol', () => {
  assert.equal(formatUkrainianPrice(54000), '54\u00A0000\u00A0₴');
  assert.equal(formatUkrainianPrice(148500), '148\u00A0500\u00A0₴');
});

test('getShortestCarouselOffset wraps seamlessly across 7 items', () => {
  assert.equal(getShortestCarouselOffset(0, 6, 7), 1);
  assert.equal(getShortestCarouselOffset(6, 0, 7), -1);
  assert.equal(getShortestCarouselOffset(3, 3, 7), 0);
});

test('cart operations add, merge identical variants, update quantity, and compute totals', () => {
  let cart: CartItem[] = [];
  const baseVariant = {
    pieceId: 'skifiya',
    pieceName: 'Крісло «Скіфія»',
    materialId: 'walnut',
    materialName: 'Морений горіх',
    colorId: 'ivory',
    colorName: 'Теплий алебастр',
    colorHex: '#EDE6DA',
    unitPrice: 54000,
  };

  cart = addOrIncrementCartItem(cart, baseVariant);
  cart = addOrIncrementCartItem(cart, baseVariant);
  assert.equal(cart.length, 1);
  assert.equal(cart[0].quantity, 2);

  cart = addOrIncrementCartItem(cart, {
    ...baseVariant,
    colorId: 'espresso',
    colorName: 'Глибокий еспресо',
    unitPrice: 58000,
  });
  assert.equal(cart.length, 2);

  const totals = calculateCartTotals(cart);
  assert.equal(totals.totalCount, 3);
  assert.equal(totals.subtotal, 166000);

  cart = updateCartItemQuantity(cart, cart[0].key, -2);
  assert.equal(cart.length, 1);
  assert.equal(calculateCartTotals(cart).subtotal, 58000);
});

test('validateCheckoutForm rejects empty fields and accepts valid Ukrainian customer details', () => {
  const invalid = validateCheckoutForm({ name: '', phone: '123', city: '' });
  assert.equal(invalid.valid, false);
  assert.ok(invalid.errors.name);
  assert.ok(invalid.errors.phone);
  assert.ok(invalid.errors.city);

  const valid = validateCheckoutForm({
    name: 'Олена Коваленко',
    phone: '+380 67 555 12 34',
    city: 'Київ, вул. Рейтарська, 19',
  });
  assert.equal(valid.valid, true);
  assert.deepEqual(valid.errors, {});
});
