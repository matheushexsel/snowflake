// Only Dodo for international checkout. server.js selects Mercado Pago in Brazil.
// Never create a new BornFlake PayPal order, even when legacy receipt keys are set.
module.exports = 'dodo';
