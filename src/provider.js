// Which checkout the site uses: PayPal when its credentials are set, otherwise Dodo Payments.
// PAYMENTS=dodo or PAYMENTS=paypal forces one.
const p = (process.env.PAYMENTS || '').toLowerCase();
module.exports = p === 'paypal' || p === 'dodo' ? p : (process.env.PAYPAL_CLIENT_ID ? 'paypal' : 'dodo');
