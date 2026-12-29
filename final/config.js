// Personal numbers for roll number FA24-BCS-127
const N = 27;                 // last two digits of the roll number
const P = (N % 5) + 8;        // 10   products to seed
const Q = (N % 5) + 3;        // 5    max quantity of one product in a cart
const T = N * 100;            // 2700 free shipping from this subtotal (Rs.)
const SHIPPING_FEE = 200;

module.exports = { N, P, Q, T, SHIPPING_FEE };
