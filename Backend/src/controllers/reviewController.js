const reviewService = require('../services/reviewService');
const { sendSuccess } = require('../utils/response');
const { assertRating } = require('../utils/validators');

function create(req, res, next) {
  try {
    const rating = assertRating(req.body.rating);
    const review = reviewService.createReview(req.user.id, {
      booking_id: req.body.booking_id,
      rating,
      comment: req.body.comment,
    });
    sendSuccess(res, review, 201);
  } catch (err) {
    next(err);
  }
}

function listPartnerReviews(req, res, next) {
  try {
    const partnerId = req.user.role === 'partner' ? req.user.id : req.params.partnerId;
    const reviews = reviewService.listByPartner(partnerId);
    sendSuccess(res, reviews);
  } catch (err) {
    next(err);
  }
}

module.exports = { create, listPartnerReviews };
