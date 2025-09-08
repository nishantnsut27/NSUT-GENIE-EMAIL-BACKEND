import express from 'express';
import nodemailer from 'nodemailer';
import cors from 'cors';
import dotenv from 'dotenv';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import bodyParser from 'body-parser';

// Load environment variables
dotenv.config();

const app = express();
const PORT = process.env.PORT || 3001;

// Security middleware
app.use(helmet());

// CORS configuration
const corsOptions = {
  origin: process.env.CORS_ORIGINS?.split(',') || ['http://localhost:5175'],
  methods: ['GET', 'POST'],
  allowedHeaders: ['Content-Type', 'Authorization'],
  credentials: true
};
app.use(cors(corsOptions));

// Rate limiting
const emailLimiter = rateLimit({
  windowMs: parseInt(process.env.EMAIL_RATE_WINDOW) || 15 * 60 * 1000, // 15 minutes
  max: parseInt(process.env.EMAIL_RATE_LIMIT) || 10, // limit each IP to 10 requests per windowMs
  message: {
    error: 'Too many email submissions, please try again later.',
    retryAfter: '15 minutes'
  },
  standardHeaders: true,
  legacyHeaders: false,
});

// Body parser middleware
app.use(bodyParser.json({ limit: '10mb' }));
app.use(bodyParser.urlencoded({ extended: true, limit: '10mb' }));

// Create Gmail transporter
const createTransporter = () => {
  return nodemailer.createTransport({
    service: 'gmail',
    auth: {
      user: process.env.GMAIL_USER,
      pass: process.env.GMAIL_APP_PASSWORD
    },
    secure: true,
    tls: {
      rejectUnauthorized: false
    }
  });
};

// Verify email configuration on startup
const verifyEmailConfig = async () => {
  try {
    const transporter = createTransporter();
    await transporter.verify();
    console.log('✅ Email configuration verified successfully');
    return true;
  } catch (error) {
    console.error('❌ Email configuration error:', error.message);
    return false;
  }
};

// Generate email content based on form type
const generateEmailContent = (formType, data) => {
  const { name, email, message, feedback, subject: customSubject } = data;
  
  const baseInfo = `
Name: ${name || 'Not provided'}
Email: ${email || 'Not provided'}
Submission Time: ${new Date().toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' })}
Form Type: ${formType.toUpperCase()}
  `.trim();

  switch (formType) {
    case 'contact':
    case 'query':
      return {
        subject: customSubject || 'New Contact Request - NSUT Campus Genie',
        html: `
          <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; background-color: #f9f9f9;">
            <div style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); padding: 30px; border-radius: 10px 10px 0 0; text-align: center;">
              <h1 style="color: white; margin: 0; font-size: 24px;">📧 New Contact Request</h1>
              <p style="color: #e2e8f0; margin: 10px 0 0 0;">NSUT Campus Genie</p>
            </div>
            
            <div style="background: white; padding: 30px; border-radius: 0 0 10px 10px; box-shadow: 0 4px 6px rgba(0,0,0,0.1);">
              <h2 style="color: #2d3748; margin-bottom: 20px;">Contact Details:</h2>
              <div style="background: #f7fafc; padding: 15px; border-radius: 8px; margin-bottom: 20px;">
                <pre style="font-family: inherit; margin: 0; white-space: pre-wrap;">${baseInfo}</pre>
              </div>
              
              <h3 style="color: #2d3748; margin-bottom: 15px;">Message:</h3>
              <div style="background: #edf2f7; padding: 20px; border-radius: 8px; border-left: 4px solid #667eea;">
                <p style="margin: 0; line-height: 1.6; color: #2d3748;">${message || 'No message provided'}</p>
              </div>
              
              <div style="margin-top: 30px; padding-top: 20px; border-top: 1px solid #e2e8f0; text-align: center; color: #718096;">
                <p style="margin: 0;">This email was sent from the NSUT Campus Genie contact form.</p>
              </div>
            </div>
          </div>
        `,
        text: `
New Contact Request - NSUT Campus Genie

${baseInfo}

Message:
${message || 'No message provided'}
        `.trim()
      };

    case 'feedback':
      return {
        subject: customSubject || 'New Feedback Submission - NSUT Campus Genie',
        html: `
          <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; background-color: #f9f9f9;">
            <div style="background: linear-gradient(135deg, #48bb78 0%, #38a169 100%); padding: 30px; border-radius: 10px 10px 0 0; text-align: center;">
              <h1 style="color: white; margin: 0; font-size: 24px;">💬 New Feedback Received</h1>
              <p style="color: #e2e8f0; margin: 10px 0 0 0;">NSUT Campus Genie</p>
            </div>
            
            <div style="background: white; padding: 30px; border-radius: 0 0 10px 10px; box-shadow: 0 4px 6px rgba(0,0,0,0.1);">
              <h2 style="color: #2d3748; margin-bottom: 20px;">Feedback Details:</h2>
              <div style="background: #f7fafc; padding: 15px; border-radius: 8px; margin-bottom: 20px;">
                <pre style="font-family: inherit; margin: 0; white-space: pre-wrap;">${baseInfo}</pre>
              </div>
              
              <h3 style="color: #2d3748; margin-bottom: 15px;">Feedback:</h3>
              <div style="background: #f0fff4; padding: 20px; border-radius: 8px; border-left: 4px solid #48bb78;">
                <p style="margin: 0; line-height: 1.6; color: #2d3748;">${feedback || message || 'No feedback provided'}</p>
              </div>
              
              <div style="margin-top: 30px; padding-top: 20px; border-top: 1px solid #e2e8f0; text-align: center; color: #718096;">
                <p style="margin: 0;">This feedback was submitted through the NSUT Campus Genie feedback form.</p>
              </div>
            </div>
          </div>
        `,
        text: `
New Feedback Submission - NSUT Campus Genie

${baseInfo}

Feedback:
${feedback || message || 'No feedback provided'}
        `.trim()
      };

    case 'newsletter':
    case 'subscribe':
      return {
        subject: customSubject || 'New Newsletter Subscriber - NSUT Campus Genie',
        html: `
          <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; background-color: #f9f9f9;">
            <div style="background: linear-gradient(135deg, #ed8936 0%, #dd6b20 100%); padding: 30px; border-radius: 10px 10px 0 0; text-align: center;">
              <h1 style="color: white; margin: 0; font-size: 24px;">📮 New Newsletter Subscriber</h1>
              <p style="color: #e2e8f0; margin: 10px 0 0 0;">NSUT Campus Genie</p>
            </div>
            
            <div style="background: white; padding: 30px; border-radius: 0 0 10px 10px; box-shadow: 0 4px 6px rgba(0,0,0,0.1);">
              <h2 style="color: #2d3748; margin-bottom: 20px;">Subscriber Details:</h2>
              <div style="background: #fffaf0; padding: 20px; border-radius: 8px; border-left: 4px solid #ed8936;">
                <pre style="font-family: inherit; margin: 0; white-space: pre-wrap;">${baseInfo}</pre>
              </div>
              
              <div style="margin-top: 30px; padding-top: 20px; border-top: 1px solid #e2e8f0; text-align: center; color: #718096;">
                <p style="margin: 0;">This subscription was made through the NSUT Campus Genie newsletter form.</p>
              </div>
            </div>
          </div>
        `,
        text: `
New Newsletter Subscriber - NSUT Campus Genie

${baseInfo}
        `.trim()
      };

    case 'bug':
    case 'report':
      return {
        subject: customSubject || 'New Bug Report - NSUT Campus Genie',
        html: `
          <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; background-color: #f9f9f9;">
            <div style="background: linear-gradient(135deg, #e53e3e 0%, #c53030 100%); padding: 30px; border-radius: 10px 10px 0 0; text-align: center;">
              <h1 style="color: white; margin: 0; font-size: 24px;">🐛 New Bug Report</h1>
              <p style="color: #e2e8f0; margin: 10px 0 0 0;">NSUT Campus Genie</p>
            </div>
            
            <div style="background: white; padding: 30px; border-radius: 0 0 10px 10px; box-shadow: 0 4px 6px rgba(0,0,0,0.1);">
              <h2 style="color: #2d3748; margin-bottom: 20px;">Bug Report Details:</h2>
              <div style="background: #f7fafc; padding: 15px; border-radius: 8px; margin-bottom: 20px;">
                <pre style="font-family: inherit; margin: 0; white-space: pre-wrap;">${baseInfo}</pre>
              </div>
              
              <h3 style="color: #2d3748; margin-bottom: 15px;">Bug Description:</h3>
              <div style="background: #fed7d7; padding: 20px; border-radius: 8px; border-left: 4px solid #e53e3e;">
                <p style="margin: 0; line-height: 1.6; color: #2d3748;">${message || 'No description provided'}</p>
              </div>
              
              <div style="margin-top: 30px; padding-top: 20px; border-top: 1px solid #e2e8f0; text-align: center; color: #718096;">
                <p style="margin: 0;">This bug report was submitted through the NSUT Campus Genie bug report form.</p>
              </div>
            </div>
          </div>
        `,
        text: `
New Bug Report - NSUT Campus Genie

${baseInfo}

Bug Description:
${message || 'No description provided'}
        `.trim()
      };

    default:
      return {
        subject: customSubject || 'New Form Submission - NSUT Campus Genie',
        html: `
          <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; background-color: #f9f9f9;">
            <div style="background: linear-gradient(135deg, #4299e1 0%, #3182ce 100%); padding: 30px; border-radius: 10px 10px 0 0; text-align: center;">
              <h1 style="color: white; margin: 0; font-size: 24px;">📝 New Form Submission</h1>
              <p style="color: #e2e8f0; margin: 10px 0 0 0;">NSUT Campus Genie</p>
            </div>
            
            <div style="background: white; padding: 30px; border-radius: 0 0 10px 10px; box-shadow: 0 4px 6px rgba(0,0,0,0.1);">
              <h2 style="color: #2d3748; margin-bottom: 20px;">Submission Details:</h2>
              <div style="background: #f7fafc; padding: 15px; border-radius: 8px; margin-bottom: 20px;">
                <pre style="font-family: inherit; margin: 0; white-space: pre-wrap;">${baseInfo}</pre>
              </div>
              
              <h3 style="color: #2d3748; margin-bottom: 15px;">Message:</h3>
              <div style="background: #e6fffa; padding: 20px; border-radius: 8px; border-left: 4px solid #4299e1;">
                <p style="margin: 0; line-height: 1.6; color: #2d3748;">${message || feedback || 'No message provided'}</p>
              </div>
              
              <div style="margin-top: 30px; padding-top: 20px; border-top: 1px solid #e2e8f0; text-align: center; color: #718096;">
                <p style="margin: 0;">This submission was made through the NSUT Campus Genie website.</p>
              </div>
            </div>
          </div>
        `,
        text: `
New Form Submission - NSUT Campus Genie

${baseInfo}

Message:
${message || feedback || 'No message provided'}
        `.trim()
      };
  }
};

// Health check endpoint
app.get('/health', (req, res) => {
  res.status(200).json({
    status: 'healthy',
    timestamp: new Date().toISOString(),
    service: 'NSUT Email Backend'
  });
});

// Main email endpoint
app.post('/send', emailLimiter, async (req, res) => {
  try {
    const { form_type, name, email, message, feedback, subject } = req.body;

    // Validate required fields
    if (!form_type) {
      return res.status(400).json({
        error: 'Form type is required',
        code: 'MISSING_FORM_TYPE'
      });
    }

    if (!email) {
      return res.status(400).json({
        error: 'Email is required',
        code: 'MISSING_EMAIL'
      });
    }

    // Validate email format
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      return res.status(400).json({
        error: 'Invalid email format',
        code: 'INVALID_EMAIL'
      });
    }

    // Check if message/feedback is provided for relevant forms
    if (['contact', 'feedback', 'bug', 'query', 'report'].includes(form_type) && 
        !message && !feedback) {
      return res.status(400).json({
        error: 'Message or feedback is required for this form type',
        code: 'MISSING_MESSAGE'
      });
    }

    const transporter = createTransporter();
    const emailContent = generateEmailContent(form_type, req.body);

    const mailOptions = {
      from: {
        name: 'NSUT Campus Genie',
        address: process.env.GMAIL_USER
      },
      to: process.env.GMAIL_USER,
      replyTo: email,
      subject: emailContent.subject,
      text: emailContent.text,
      html: emailContent.html,
      headers: {
        'X-Form-Type': form_type,
        'X-User-Email': email,
        'X-Submission-Time': new Date().toISOString()
      }
    };

    await transporter.sendMail(mailOptions);

    console.log(`📧 Email sent successfully - Type: ${form_type}, From: ${email}`);

    res.status(200).json({
      success: true,
      message: 'Email sent successfully',
      formType: form_type,
      timestamp: new Date().toISOString()
    });

  } catch (error) {
    console.error('❌ Email sending error:', error);

    // Handle specific nodemailer errors
    if (error.code === 'EAUTH') {
      return res.status(500).json({
        error: 'Email authentication failed',
        code: 'EMAIL_AUTH_ERROR'
      });
    }

    if (error.code === 'ECONNECTION') {
      return res.status(500).json({
        error: 'Email service connection failed',
        code: 'EMAIL_CONNECTION_ERROR'
      });
    }

    res.status(500).json({
      error: 'Failed to send email',
      code: 'EMAIL_SEND_ERROR',
      details: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
});

// Generic contact endpoint for backward compatibility
app.post('/contact', emailLimiter, (req, res) => {
  req.body.form_type = req.body.form_type || 'contact';
  app.handle('/send', req, res);
});

// Newsletter endpoint for backward compatibility
app.post('/newsletter', emailLimiter, (req, res) => {
  req.body.form_type = req.body.form_type || 'newsletter';
  app.handle('/send', req, res);
});

// Feedback endpoint for backward compatibility
app.post('/feedback', emailLimiter, (req, res) => {
  req.body.form_type = req.body.form_type || 'feedback';
  app.handle('/send', req, res);
});

// Handle 404
app.use('*', (req, res) => {
  res.status(404).json({
    error: 'Endpoint not found',
    code: 'NOT_FOUND',
    availableEndpoints: ['/health', '/send', '/contact', '/newsletter', '/feedback']
  });
});

// Global error handler
app.use((error, req, res, next) => {
  console.error('🚨 Global error:', error);
  res.status(500).json({
    error: 'Internal server error',
    code: 'INTERNAL_ERROR',
    timestamp: new Date().toISOString()
  });
});

// Start server
const startServer = async () => {
  const emailConfigValid = await verifyEmailConfig();
  
  if (!emailConfigValid && process.env.NODE_ENV === 'production') {
    console.error('❌ Cannot start server: Email configuration invalid');
    process.exit(1);
  }

  app.listen(PORT, () => {
    console.log(`🚀 Email Backend Server running on port ${PORT}`);
    console.log(`📧 Email service: ${emailConfigValid ? 'Ready' : 'Not configured'}`);
    console.log(`🔒 CORS enabled for: ${corsOptions.origin.join(', ')}`);
    console.log(`⚡ Rate limit: ${process.env.EMAIL_RATE_LIMIT || 10} requests per ${(parseInt(process.env.EMAIL_RATE_WINDOW) || 900000) / 60000} minutes`);
  });
};

startServer().catch(error => {
  console.error('❌ Failed to start server:', error);
  process.exit(1);
});
