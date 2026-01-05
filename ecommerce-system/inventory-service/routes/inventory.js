const express = require("express");
const axios = require("axios");
const { verifyToken } = require("../middleware/auth");
const {
  createProductValidation,
  updateProductValidation,
  updateQuantityValidation,
} = require("../middleware/validation");
const Product = require("../models/Product");

const router = express.Router();

// @route   GET api/inventory
// @desc    Get all products
// @access  Private
router.get("/", verifyToken, async (req, res) => {
  try {
    const { category, active, page = 1, limit = 10 } = req.query;

    // Build filter object
    const filter = {};
    if (category) filter.category = category;
    if (active !== undefined) filter.isActive = active === "true";

    // Calculate pagination
    const skip = (parseInt(page) - 1) * parseInt(limit);

    const products = await Product.find(filter)
      .limit(parseInt(limit))
      .skip(skip)
      .sort({ createdAt: -1 });

    const total = await Product.countDocuments(filter);

    res.json({
      products,
      totalPages: Math.ceil(total / parseInt(limit)),
      currentPage: parseInt(page),
      total,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Server error" });
  }
});

// @route   GET api/inventory/:id
// @desc    Get product by ID
// @access  Private
router.get("/:id", verifyToken, async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);

    if (!product) {
      return res.status(404).json({ error: "Product not found" });
    }

    res.json(product);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Server error" });
  }
});

// @route   POST api/inventory
// @desc    Create a new product
// @access  Private
router.post("/", verifyToken, async (req, res) => {
  try {
    // Validate request body
    const { error } = createProductValidation(req.body);
    if (error) {
      return res.status(400).json({ error: error.details[0].message });
    }

    const {
      name,
      description,
      price,
      category,
      quantity,
      sku,
      images,
      minStockLevel,
    } = req.body;

    // Check if SKU already exists
    const existingProduct = await Product.findOne({ sku });
    if (existingProduct) {
      return res
        .status(400)
        .json({ error: "Product with this SKU already exists" });
    }

    const product = new Product({
      name,
      description,
      price,
      category,
      quantity,
      sku,
      images: images || [],
      minStockLevel: minStockLevel || 10,
    });

    await product.save();

    // Send notification about new product
    try {
      await axios.post(
        `${
          process.env.NOTIFICATIONS_SERVICE_URL || "http://localhost:4003"
        }/api/notifications`,
        {
          type: "product_added",
          message: `New product ${name} added to inventory`,
          productId: product._id,
        }
      );
    } catch (error) {
      console.error("Failed to send notification:", error.message);
      // Don't fail the product creation if notification fails
    }

    res.status(201).json(product);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Server error during product creation" });
  }
});

// @route   PUT api/inventory/:id
// @desc    Update product by ID
// @access  Private
router.put("/:id", verifyToken, async (req, res) => {
  try {
    // Validate request body
    const { error } = updateProductValidation(req.body);
    if (error) {
      return res.status(400).json({ error: error.details[0].message });
    }

    const product = await Product.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });

    if (!product) {
      return res.status(404).json({ error: "Product not found" });
    }

    res.json(product);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Server error" });
  }
});

// @route   PUT api/inventory/:id/quantity
// @desc    Update product quantity
// @access  Private
router.put("/:id/quantity", verifyToken, async (req, res) => {
  try {
    // Validate request body
    const { error } = updateQuantityValidation(req.body);
    if (error) {
      return res.status(400).json({ error: error.details[0].message });
    }

    const product = await Product.findByIdAndUpdate(
      req.params.id,
      { quantity: req.body.quantity },
      { new: true, runValidators: true }
    );

    if (!product) {
      return res.status(404).json({ error: "Product not found" });
    }

    // Check if stock is low and send notification
    if (product.quantity <= product.minStockLevel) {
      try {
        await axios.post(
          `${
            process.env.NOTIFICATIONS_SERVICE_URL || "http://localhost:4003"
          }/api/notifications`,
          {
            type: "low_stock",
            message: `Low stock alert for ${product.name}: ${product.quantity} items remaining`,
            productId: product._id,
            currentQuantity: product.quantity,
          }
        );
      } catch (error) {
        console.error("Failed to send low stock notification:", error.message);
      }
    }

    res.json(product);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Server error" });
  }
});

// @route   PUT api/inventory/:id/increase
// @desc    Increase product quantity
// @access  Private
router.put("/:id/increase", verifyToken, async (req, res) => {
  try {
    const { quantity } = req.body;

    if (!quantity || quantity <= 0) {
      return res
        .status(400)
        .json({ error: "Quantity must be a positive number" });
    }

    const product = await Product.findByIdAndUpdate(
      req.params.id,
      { $inc: { quantity: quantity } },
      { new: true, runValidators: true }
    );

    if (!product) {
      return res.status(404).json({ error: "Product not found" });
    }

    res.json(product);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Server error" });
  }
});

// @route   PUT api/inventory/:id/decrease
// @desc    Decrease product quantity
// @access  Private
router.put("/:id/decrease", verifyToken, async (req, res) => {
  try {
    const { quantity } = req.body;

    if (!quantity || quantity <= 0) {
      return res
        .status(400)
        .json({ error: "Quantity must be a positive number" });
    }

    const product = await Product.findById(req.params.id);

    if (!product) {
      return res.status(404).json({ error: "Product not found" });
    }

    if (product.quantity < quantity) {
      return res.status(400).json({ error: "Insufficient quantity in stock" });
    }

    const updatedProduct = await Product.findByIdAndUpdate(
      req.params.id,
      { $inc: { quantity: -quantity } },
      { new: true, runValidators: true }
    );

    // Check if stock is low and send notification
    if (updatedProduct.quantity <= updatedProduct.minStockLevel) {
      try {
        await axios.post(
          `${
            process.env.NOTIFICATIONS_SERVICE_URL || "http://localhost:4003"
          }/api/notifications`,
          {
            type: "low_stock",
            message: `Low stock alert for ${updatedProduct.name}: ${updatedProduct.quantity} items remaining`,
            productId: updatedProduct._id,
            currentQuantity: updatedProduct.quantity,
          }
        );
      } catch (error) {
        console.error("Failed to send low stock notification:", error.message);
      }
    }

    res.json(updatedProduct);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Server error" });
  }
});

// @route   DELETE api/inventory/:id
// @desc    Delete product by ID
// @access  Private
router.delete("/:id", verifyToken, async (req, res) => {
  try {
    const product = await Product.findByIdAndDelete(req.params.id);

    if (!product) {
      return res.status(404).json({ error: "Product not found" });
    }

    res.json({ message: "Product removed" });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Server error" });
  }
});

module.exports = router;
