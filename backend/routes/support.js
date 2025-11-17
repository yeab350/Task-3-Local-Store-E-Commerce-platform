const express = require('express');
const optionalAuth = require('../middleware/optionalAuth');
const auth = require('../middleware/auth');
const requireAdmin = require('../middleware/requireAdmin');
const {
  createTicket,
  listTickets,
  updateTicketStatus,
} = require('../controllers/supportController');

const router = express.Router();

router.post('/', optionalAuth, createTicket);
router.get('/', auth, requireAdmin, listTickets);
router.put('/:id/status', auth, requireAdmin, updateTicketStatus);

module.exports = router;
