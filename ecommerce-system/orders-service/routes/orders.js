const express = require("express");
const axios = require("axios");
const { verifyToken } = require("../middleware/auth");
const { createOrderValidation } = require("../middleware/validation");
const Order = require("../models/Order");

const router = express.Router();

// @route   POST api/orders
// @desc    Create a new order
// @access  Private
router.post("/", verifyToken, async (req, res) => {
  try {
    // Validate request body
    const { error } = createOrderValidation(req.body);
    if (error) {
      return res.status(400).json({ error: error.details[0].message });
    }

    const { items, totalAmount, shippingAddress, paymentMethod } = req.body;

    // Check inventory availability by calling inventory service
    for (const item of items) {
      try {
        const inventoryResponse = await axios.get(
          `${
            process.env.INVENTORY_SERVICE_URL || "http://localhost:4002"
          }/api/inventory/${item.productId}`
        );
        if (inventoryResponse.data.quantity < item.quantity) {
          return res
            .status(400)
            .json({ error: `Insufficient inventory for product ${item.name}` });
        }
      } catch (error) {
        return res
          .status(500)
          .json({ error: "Failed to check inventory availability" });
      }
    }

    // Create new order
    const order = new Order({
      userId: req.userId,
      items,
      totalAmount,
      shippingAddress,
      paymentMethod,
    });

    await order.save();

    // Update inventory by calling inventory service
    for (const item of items) {
      try {
        await axios.put(
          `${
            process.env.INVENTORY_SERVICE_URL || "http://localhost:4002"
          }/api/inventory/${item.productId}/decrease`,
          {
            quantity: item.quantity,
          }
        );
      } catch (error) {
        // Rollback: restore inventory if order creation fails after inventory update
        for (const rollbackItem of items) {
          if (rollbackItem._id !== item._id) {
            try {
              await axios.put(
                `${
                  process.env.INVENTORY_SERVICE_URL || "http://localhost:4002"
                }/api/inventory/${rollbackItem.productId}/increase`,
                {
                  quantity: rollbackItem.quantity,
                }
              );
            } catch (rollbackError) {
              console.error(
                "Failed to rollback inventory:",
                rollbackError.message
              );
            }
          }
        }
        return res.status(500).json({ error: "Failed to update inventory" });
      }
    }

    // Send notification by calling notification service
    try {
      await axios.post(
        `${
          process.env.NOTIFICATIONS_SERVICE_URL || "http://localhost:4003"
        }/api/notifications`,
        {
          userId: req.userId,
          type: "order_created",
          message: `New order #${order._id} created successfully`,
          orderId: order._id,
        }
      );
    } catch (error) {
      console.error("Failed to send notification:", error.message);
      // Don't fail the order creation if notification fails
    }

    res.status(201).json(order);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Server error during order creation" });
  }
});

// @route   GET api/orders
// @desc    Get all orders for the authenticated user
// @access  Private
router.get("/", verifyToken, async (req, res) => {
  try {
    const orders = await Order.find({ userId: req.userId }).sort({
      createdAt: -1,
    });
    res.json(orders);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Server error" });
  }
});

// @route   GET api/orders/:id
// @desc    Get order by ID
// @access  Private
router.get("/:id", verifyToken, async (req, res) => {
  try {
    const order = await Order.findOne({
      _id: req.params.id,
      userId: req.userId,
    });

    if (!order) {
      return res.status(404).json({ error: "Order not found" });
    }

    res.json(order);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Server error" });
  }
});

// @route   PUT api/orders/:id
// @desc    Update order status
// @access  Private (admin only - would need additional auth check in production)
router.put("/:id", verifyToken, async (req, res) => {
  try {
    const { status } = req.body;

    // In a real application, you'd add additional validation to ensure only authorized users can update
    // For example, only admin users can change order status

    const order = await Order.findByIdAndUpdate(
      req.params.id,
      { status },
      { new: true, runValidators: true }
    );

    if (!order) {
      return res.status(404).json({ error: "Order not found" });
    }

    res.json(order);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Server error" });
  }
});

// @route   GET api/orders/user/:userId
// @desc    Get orders for a specific user (admin only)
// @access  Private (would need admin auth in production)
router.get("/user/:userId", verifyToken, async (req, res) => {
  try {
    // In a real application, you'd verify that the requesting user is an admin
    const orders = await Order.find({ userId: req.params.userId }).sort({
      createdAt: -1,
    });
    res.json(orders);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Server error" });
  }
});

module.exports = router;
