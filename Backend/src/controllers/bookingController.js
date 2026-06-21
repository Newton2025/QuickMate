const bookingService = require('../services/bookingService');
const { sendSuccess } = require('../utils/response');

function create(req, res, next) {
  try {
    const booking = bookingService.createBooking(req.user.id, req.body);
    sendSuccess(res, booking, 201);
  } catch (err) {
    next(err);
  }
}

function getById(req, res, next) {
  try {
    const booking = bookingService.getById(req.params.id);
    sendSuccess(res, booking);
  } catch (err) {
    next(err);
  }
}

function listMine(req, res, next) {
  try {
    const { status } = req.query;

    if (req.user.role === 'customer') {
      const bookings = bookingService.listByCustomer(req.user.id, status);
      return sendSuccess(res, bookings);
    }

    if (req.query.pending === 'true') {
      const bookings = bookingService.listPendingForPartner(req.user.id);
      return sendSuccess(res, bookings);
    }

    const bookings = bookingService.listByPartner(req.user.id, status);
    sendSuccess(res, bookings);
  } catch (err) {
    next(err);
  }
}

function accept(req, res, next) {
  try {
    const booking = bookingService.acceptBooking(req.params.id, req.user.id);
    sendSuccess(res, booking);
  } catch (err) {
    next(err);
  }
}

function reject(req, res, next) {
  try {
    const booking = bookingService.rejectBooking(req.params.id, req.user.id);
    sendSuccess(res, booking);
  } catch (err) {
    next(err);
  }
}

function start(req, res, next) {
  try {
    const booking = bookingService.startBooking(req.params.id, req.user.id);
    sendSuccess(res, booking);
  } catch (err) {
    next(err);
  }
}

function complete(req, res, next) {
  try {
    const booking = bookingService.completeBooking(req.params.id, req.user.id);
    sendSuccess(res, booking);
  } catch (err) {
    next(err);
  }
}

function updateLocation(req, res, next) {
  try {
    const { lat, lng } = req.body;
    bookingService.updatePartnerLocation(req.user.id, lat, lng);
    sendSuccess(res, { lat, lng });
  } catch (err) {
    next(err);
  }
}

function cancel(req, res, next) {
  try {
    const booking = bookingService.cancelBooking(req.params.id, req.user.id);
    sendSuccess(res, booking);
  } catch (err) {
    next(err);
  }
}

module.exports = {
  create,
  getById,
  listMine,
  accept,
  reject,
  start,
  complete,
  cancel,
  updateLocation,
};
