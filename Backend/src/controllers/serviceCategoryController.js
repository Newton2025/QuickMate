const serviceCategoryService = require('../services/serviceCategoryService');
const { sendSuccess } = require('../utils/response');

function list(req, res, next) {
  try {
    const categories = serviceCategoryService.listActive();
    sendSuccess(res, categories);
  } catch (err) {
    next(err);
  }
}

function getById(req, res, next) {
  try {
    const category = serviceCategoryService.getById(req.params.id);
    sendSuccess(res, category);
  } catch (err) {
    next(err);
  }
}

module.exports = { list, getById };
