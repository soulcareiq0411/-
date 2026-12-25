import test from 'node:test';
import assert from 'node:assert/strict';
import { BOUQUETS } from '../data/products';
import {
  addOrIncrementCartItem,
  buildConfirmedOrder,
  calculateDeliveryFee,
  calculateSubtotal,
  formatIQD,
  getCartCount,
  getUnitPrice,
  removeCartItem,
  updateCartQuantity,
  validateCheckoutForm,
} from './cart';

test('formatIQD formats numbers with commas and IQD suffix', () => {
  assert.equal(formatIQD(85000), '85,000 د.ع');
  assert.equal(formatIQD(0), '0 د.ع');
});

test('getUnitPrice applies size delta properly', () => {
  const box = BOUQUETS[0];
  assert.equal(getUnitPrice(box, 'standard'), box.basePrice);
  assert.equal(getUnitPrice(box, 'large'), box.basePrice + 25000);
  assert.equal(getUnitPrice(box, 'royal'), box.basePrice + 55000);
});

test('cart add, increment, separate note keys, update, and remove work reliably', () => {
  const box = BOUQUETS[0];
  const basket = BOUQUETS[1];

  let cart = addOrIncrementCartItem([], box, 'standard', 'كل عام وأنت بخير');
  assert.equal(cart.length, 1);
  assert.equal(getCartCount(cart), 1);

  // Adding same item with same note increments qty
  cart = addOrIncrementCartItem(cart, box, 'standard', 'كل عام وأنت بخير');
  assert.equal(cart.length, 1);
  assert.equal(cart[0].quantity, 2);

  // Different note creates separate line item
  cart = addOrIncrementCartItem(cart, box, 'standard', 'مبروك التخرج');
  assert.equal(cart.length, 2);

  // Adding a second bouquet
  cart = addOrIncrementCartItem(cart, basket, 'large', '');
  assert.equal(getCartCount(cart), 4);

  const subtotal = calculateSubtotal(cart);
  assert.equal(subtotal, box.basePrice * 3 + (basket.basePrice + 25000));

  // Decrementing to 0 removes item
  const thirdKey = cart[2].key;
  cart = updateCartQuantity(cart, thirdKey, -1);
  assert.equal(cart.length, 2);

  // Direct remove
  cart = removeCartItem(cart, cart[0].key);
  assert.equal(cart.length, 1);
});

test('delivery fee applies free threshold and pickup waiver', () => {
  assert.equal(calculateDeliveryFee(0, 'karrada'), 0);
  assert.equal(calculateDeliveryFee(50000, 'karrada'), 4000);
  assert.equal(calculateDeliveryFee(50000, 'pickup'), 0);
  assert.equal(calculateDeliveryFee(120000, 'mansour'), 0);
  assert.equal(calculateDeliveryFee(150000, 'karkh'), 0);
});

test('validateCheckoutForm enforces name, Iraqi phone, and delivery address', () => {
  const bad = validateCheckoutForm({
    fullName: 'م',
    phone: '12345',
    zoneId: 'karrada',
    address: '',
    paymentMethod: 'cod',
    deliveryNotes: '',
  });
  assert.ok(bad.fullName);
  assert.ok(bad.phone);
  assert.ok(bad.address);

  const pickupOk = validateCheckoutForm({
    fullName: 'مصطفى حسن',
    phone: '07755666896',
    zoneId: 'pickup',
    address: '',
    paymentMethod: 'zaincash',
    deliveryNotes: '',
  });
  assert.deepEqual(pickupOk, {});
});

test('buildConfirmedOrder produces valid WhatsApp URL with encoded order details', () => {
  const cart = addOrIncrementCartItem([], BOUQUETS[0], 'large', 'ألف مبروك');
  const order = buildConfirmedOrder(
    cart,
    {
      fullName: 'نور علي',
      phone: '07701234567',
      zoneId: 'karrada',
      address: 'الكرادة داخل قرب ساحة كهرمانة',
      paymentMethod: 'zaincash',
      deliveryNotes: 'التوصيل مساءً',
    },
    'BBJ-1042'
  );

  assert.equal(order.orderRef, 'BBJ-1042');
  assert.equal(order.subtotal, BOUQUETS[0].basePrice + 25000);
  assert.equal(order.deliveryFee, 4000);
  assert.equal(order.total, order.subtotal + 4000);
  assert.ok(order.whatsappUrl.startsWith('https://wa.me/9647755666896?text='));
  const decoded = decodeURIComponent(order.whatsappUrl);
  assert.ok(decoded.includes('BBJ-1042'));
  assert.ok(decoded.includes('ألف مبروك'));
  assert.ok(decoded.includes('زين كاش'));
  assert.ok(decoded.includes('نور علي'));
});
