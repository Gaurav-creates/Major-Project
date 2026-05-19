const express = require('express');
const Notification = require('../modal/Notification');
const { authenticate } = require('../middleware/auth');

const router = express.Router();

// Get all notifications for logged in user
router.get('/', authenticate, async (req, res) => {
    try {
        const notifications = await Notification.find({ recipient: req.auth.id })
            .sort({ createdAt: -1 })
            .limit(50);
        res.ok(notifications, 'Notifications fetched successfully');
    } catch (error) {
        res.serverError('Failed to fetch notifications', [error.message]);
    }
});

// Get unread count
router.get('/unread-count', authenticate, async (req, res) => {
    try {
        const count = await Notification.countDocuments({ 
            recipient: req.auth.id, 
            isRead: false 
        });
        res.ok({ count }, 'Unread count fetched');
    } catch (error) {
        res.serverError('Failed to fetch unread count', [error.message]);
    }
});

// Mark notification as read
router.put('/mark-as-read/:id', authenticate, async (req, res) => {
    try {
        const notification = await Notification.findOneAndUpdate(
            { _id: req.params.id, recipient: req.auth.id },
            { isRead: true },
            { new: true }
        );
        if (!notification) return res.notFound('Notification not found');
        res.ok(notification, 'Notification marked as read');
    } catch (error) {
        res.serverError('Failed to update notification', [error.message]);
    }
});

// Mark all as read
router.put('/mark-all-read', authenticate, async (req, res) => {
    try {
        await Notification.updateMany(
            { recipient: req.auth.id, isRead: false },
            { isRead: true }
        );
        res.ok({}, 'All notifications marked as read');
    } catch (error) {
        res.serverError('Failed to update notifications', [error.message]);
    }
});

module.exports = router;
