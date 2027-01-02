const api = require('../utils/apiResponse');
const validator = require('validator');
const password = value => typeof value === 'string' && value.length > 0 && Buffer.byteLength(value) <= 72;
const strong = value => password(value) && value.trim().length >= 12;
const text = value => typeof value === 'string' && value.trim().length > 0 && value.length <= 100;
const rules = {
  email: value => typeof value === 'string' && validator.isEmail(value),
  password: strong, currentPassword: password, newPassword: strong,
  phone: value => typeof value === 'string' && /^[+()0-9 .-]{0,25}$/.test(value),
  userId: validator.isMongoId, managerId: validator.isMongoId, teamId: validator.isMongoId,
  isActive: value => typeof value === 'boolean',
  salary: value => Number.isFinite(value) && value >= 0,
  hireDate: validator.isISO8601,
  amenities: value => Array.isArray(value) && value.length <= 100 && value.every(text)
};

function fields(allowed, required = [], login = false) {
  return (req, res, next) => {
    const data = req.body;
    const fail = () => api.unprocessableEntity(res, 'Invalid request fields');
    if (!data || Array.isArray(data) || !Object.keys(data).length ||
        required.some(key => !Object.hasOwn(data, key))) return fail();
    for (const key of Object.keys(data)) {
      if (!allowed.includes(key)) return fail();
      if (key === 'email' && typeof data.email === 'string') data.email = data.email.trim().toLowerCase();
      const check = login && key === 'password' ? password : rules[key] || text;
      if (['userId', 'managerId', 'teamId', 'hireDate'].includes(key) && typeof data[key] !== 'string') return fail();
      if (!check(data[key])) return fail();
    }
    next();
  };
}
const credentials = ['email', 'password'];
const change = ['currentPassword', 'newPassword'];
module.exports = {
  fields,
  loginValidation: fields(credentials, credentials, true),
  changePasswordValidation: fields(change, change),
  profileValidation: fields(['firstName', 'lastName', 'phone'])
};
