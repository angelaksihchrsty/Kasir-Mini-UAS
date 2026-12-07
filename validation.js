function positiveInteger(value) {
  const number = Number(value);
  return Number.isInteger(number) && number > 0;
}

function validPrice(value) {
  const number = Number(value);
  return Number.isFinite(number) && number >= 0;
}

module.exports = { positiveInteger, validPrice };
