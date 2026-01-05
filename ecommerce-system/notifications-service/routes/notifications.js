const express = require("express");
const { verifyToken } = require("../middleware/auth");
const { createNotificationValidation } = require("../middleware/validation");
const Notification = require("../models/Notification");
const { sendEmail, formatEmail } = require("../services/emailService");

const router = express.Router();

// @route   POST api/notifications
// @desc    Create a new notification
// @access  Private
router.post("/", verifyToken, async (req, res) => {
  try {
    // Validate request body
    const { error } = createNotificationValidation(req.body);
    if (error) {
      return res.status(400).json({ error: error.details[0].message });
    }

    const { userId, type, message, data } = req.body;

    const notification = new Notification({
      userId,
      type,
      message,
      data,
    });

    await notification.save();

    // Attempt to send email notification
    try {
      // Fetch user email from auth service
      const axios = require('axios');
      const authResponse = await axios.get(`${process.env.AUTH_SERVICE_URL || 'http://auth-service:4000'}/api/auth/profile`, {
        headers: {
          'Authorization': req.headers.authorization
        }
      });
      
      const userEmail = authResponse.data.user.email;
      const { subject, html } = formatEmail(notification);
      await sendEmail(userEmail, subject, html);

      // Mark notification as sent
      notification.sent = true;
      notification.sentAt = new Date();
      await notification.save();
    } catch (emailError) {
      console.error("Failed to send email notification:", emailError.message);
      // Don't fail the notification creation if email fails
    }

    res.status(201).json(notification);
  } catch (error) {
    console.error(error);
    res
      .status(500)
      .json({ error: "Server error during notification creation" });
  }
});

// @route   GET api/notifications
// @desc    Get all notifications for the authenticated user
// @access  Private
router.get("/", verifyToken, async (req, res) => {
  try {
    const notifications = await Notification.find({ userId: req.userId }).sort({
      createdAt: -1,
    });
    res.json(notifications);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Server error" });
  }
});

// @route   GET api/notifications/unread
// @desc    Get unread notifications for the authenticated user
// @access  Private
router.get("/unread", verifyToken, async (req, res) => {
  try {
    const notifications = await Notification.find({
      userId: req.userId,
      read: false,
    }).sort({ createdAt: -1 });
    res.json(notifications);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Server error" });
  }
});

// @route   PUT api/notifications/:id/read
// @desc    Mark notification as read
// @access  Private
router.put("/:id/read", verifyToken, async (req, res) => {
  try {
    const notification = await Notification.findOneAndUpdate(
      { _id: req.params.id, userId: req.userId },
      { read: true },
      { new: true }
    );

    if (!notification) {
      return res.status(404).json({ error: "Notification not found" });
    }

    res.json(notification);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Server error" });
  }
});

// @route   PUT api/notifications/read-all
// @desc    Mark all notifications as read for the authenticated user
// @access  Private
router.put("/read-all", verifyToken, async (req, res) => {
  try {
    await Notification.updateMany(
      { userId: req.userId, read: false },
      { read: true }
    );

    res.json({ message: "All notifications marked as read" });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Server error" });
  }
});

// @route   DELETE api/notifications/:id
// @desc    Delete notification by ID
// @access  Private
router.delete("/:id", verifyToken, async (req, res) => {
  try {
    const notification = await Notification.findOneAndDelete({
      _id: req.params.id,
      userId: req.userId,
    });

    if (!notification) {
      return res.status(404).json({ error: "Notification not found" });
    }

    res.json({ message: "Notification removed" });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Server error" });
  }
});

module.exports = router;
