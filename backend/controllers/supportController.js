const SupportTicket = require('../models/SupportTicket');
const User = require('../models/User');

const sanitize = (value = '') => value.toString().trim();

exports.createTicket = async (req, res) => {
  try {
    let { name, email, subject, message } = req.body;

    if (!name || !email || !subject || !message) {
      return res.status(400).json({ message: 'All fields are required' });
    }

    name = sanitize(name);
    email = sanitize(email).toLowerCase();
    subject = sanitize(subject);
    message = sanitize(message);

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return res.status(400).json({ message: 'Invalid email address' });
    }

    let userId = null;
    if (req.user?.id) {
      const user = await User.findById(req.user.id);
      if (user) {
        userId = user._id;
        name = user.name;
        email = user.email.toLowerCase();
      }
    }

    const ticket = await SupportTicket.create({
      user: userId,
      name,
      email,
      subject,
      message,
    });

    res.status(201).json({ message: 'Support request submitted', ticket });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.listTickets = async (req, res) => {
  try {
    const tickets = await SupportTicket.find({})
      .populate('user', 'name email role')
      .sort({ createdAt: -1 })
      .lean();

    res.json({ tickets });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.updateTicketStatus = async (req, res) => {
  try {
    const allowedStatuses = ['open', 'in_progress', 'resolved', 'closed'];
    const { status } = req.body;

    if (!allowedStatuses.includes(status)) {
      return res.status(400).json({ message: 'Invalid status value' });
    }

    const ticket = await SupportTicket.findByIdAndUpdate(
      req.params.id,
      { status },
      { new: true }
    ).lean();

    if (!ticket) {
      return res.status(404).json({ message: 'Support ticket not found' });
    }

    res.json({ message: 'Support ticket updated', ticket });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
