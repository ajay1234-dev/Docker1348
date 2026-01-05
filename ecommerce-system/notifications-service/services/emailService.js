const nodemailer = require("nodemailer");

// Create transporter for sending emails
const createTransporter = () => {
  return nodemailer.createTransporter({
    host: process.env.EMAIL_HOST || "smtp.gmail.com",
    port: process.env.EMAIL_PORT || 587,
    secure: false, // true for 465, false for other ports
    auth: {
      user: process.env.EMAIL_USER,
      pass: process.env.EMAIL_PASS,
    },
  });
};

// Send email function
const sendEmail = async (to, subject, html) => {
  try {
    const transporter = createTransporter();

    const mailOptions = {
      from: process.env.EMAIL_FROM || "noreply@ecommerce.com",
      to,
      subject,
      html,
    };

    const result = await transporter.sendMail(mailOptions);
    console.log("Email sent successfully:", result.messageId);
    return result;
  } catch (error) {
    console.error("Error sending email:", error);
    throw error;
  }
};

// Format email based on notification type
const formatEmail = (notification) => {
  const { type, message, data } = notification;

  let subject, html;

  switch (type) {
    case "order_created":
      subject = "Order Confirmation";
      html = `
        <h2>Order Confirmation</h2>
        <p>Your order #${data.orderId} has been created successfully.</p>
        <p>Thank you for your purchase!</p>
      `;
      break;
    case "order_delivered":
      subject = "Order Delivered";
      html = `
        <h2>Order Delivered</h2>
        <p>Your order #${data.orderId} has been delivered.</p>
        <p>Thank you for shopping with us!</p>
      `;
      break;
    case "low_stock":
      subject = "Low Stock Alert";
      html = `
        <h2>Low Stock Alert</h2>
        <p>${message}</p>
        <p>Please restock the item soon.</p>
      `;
      break;
    case "product_added":
      subject = "New Product Added";
      html = `
        <h2>New Product Added</h2>
        <p>${message}</p>
      `;
      break;
    default:
      subject = "Notification";
      html = `<p>${message}</p>`;
  }

  return { subject, html };
};

module.exports = {
  sendEmail,
  formatEmail,
};
