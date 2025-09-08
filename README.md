# NSUT Campus Genie - Email Backend Setup

This document provides comprehensive instructions for setting up the email backend system for all forms across the NSUT Campus Genie website.

## 🚀 Features

- **Universal Email Backend**: Handles all form types (Contact, Feedback, Newsletter, Bug Reports)
- **Gmail Integration**: Uses Gmail SMTP with App Password for secure email delivery
- **Form Type Detection**: Automatically formats emails based on form type
- **Rate Limiting**: Prevents spam with configurable rate limits
- **CORS Support**: Enables cross-origin requests from frontend
- **Security**: Helmet.js for security headers, input validation
- **Beautiful Email Templates**: HTML emails with professional styling
- **Error Handling**: Comprehensive error messages and logging
- **Frontend Integration**: React components and vanilla JS support

## 📋 Prerequisites

1. **Node.js** (v16 or higher)
2. **Gmail Account** with App Password enabled
3. **NSUT Campus Genie** frontend running

## 🔧 Backend Setup

### 1. Navigate to Email Backend Directory

```bash
cd email-backend
```

### 2. Install Dependencies

```bash
npm install
```

### 3. Configure Gmail App Password

#### Step 1: Enable 2-Factor Authentication
1. Go to [Google Account Settings](https://myaccount.google.com/)
2. Navigate to "Security" → "2-Step Verification"
3. Enable 2-Step Verification if not already enabled

#### Step 2: Generate App Password
1. Go to "Security" → "App passwords"
2. Select "Mail" and "Other (Custom name)"
3. Enter "NSUT Campus Genie" as the app name
4. Copy the generated 16-character password

### 4. Environment Configuration

Copy the environment file:
```bash
cp .env.example .env
```

Update `.env` with your Gmail credentials:
```env
GMAIL_USER=nsutgenie@gmail.com
GMAIL_APP_PASSWORD=your_16_character_app_password_here

PORT=3001
NODE_ENV=development

EMAIL_RATE_LIMIT=10
EMAIL_RATE_WINDOW=900000

CORS_ORIGINS=http://localhost:5175,http://localhost:3000,https://nsut-genie.netlify.app
```

### 5. Start the Backend Server

```bash
npm start
```

The server will start on `http://localhost:3001`

You should see:
```
✅ Email configuration verified successfully
🚀 Email Backend Server running on port 3001
📧 Email service: Ready
🔒 CORS enabled for: http://localhost:5175, http://localhost:3000, https://nsut-genie.netlify.app
⚡ Rate limit: 10 requests per 15 minutes
```

## 🎨 Frontend Integration

### React Components (TypeScript)

#### 1. Use the Universal Form Component

```tsx
import UniversalForm from './components/UniversalForm'

// Contact Form
<UniversalForm
  formType="contact"
  title="Get in Touch"
  fields={['name', 'email', 'subject', 'message']}
  onSuccess={(response) => console.log('Success:', response)}
  onError={(error) => console.log('Error:', error)}
/>

// Feedback Form
<UniversalForm
  formType="feedback"
  fields={['name', 'email', 'message']}
  placeholder={{
    message: "Share your thoughts about NSUT Campus Genie..."
  }}
/>

// Newsletter Subscription
<UniversalForm
  formType="newsletter"
  title="Stay Updated"
  fields={['email']}
  className="max-w-md mx-auto"
/>

// Bug Report
<UniversalForm
  formType="bug"
  title="Report an Issue"
  fields={['name', 'email', 'message']}
  placeholder={{
    message: "Describe the bug you encountered..."
  }}
/>
```

#### 2. Update Existing Contact Component

The existing `Contact.tsx` component has been updated to work with the email backend. It now includes:
- Form submission to `http://localhost:3001/send`
- Loading states with spinner
- Success/error message display
- Form reset on successful submission

### Vanilla JavaScript/HTML Forms

#### 1. Include the Forms Handler

```html
<script src="js/forms.js"></script>
```

#### 2. Create Forms with Proper Structure

```html
<!-- Contact Form -->
<form id="contactForm">
  <input type="hidden" name="form_type" value="contact">
  <div class="form-status"></div>
  
  <div class="form-group">
    <label for="name">Name</label>
    <input type="text" name="name" required>
  </div>
  
  <div class="form-group">
    <label for="email">Email</label>
    <input type="email" name="email" required>
  </div>
  
  <div class="form-group">
    <label for="message">Message</label>
    <textarea name="message" required></textarea>
  </div>
  
  <button type="submit">
    <span>Send Message</span>
    <i class="fas fa-paper-plane"></i>
  </button>
</form>

<!-- Newsletter Form -->
<form data-form-type="newsletter">
  <input type="hidden" name="form_type" value="newsletter">
  <div class="form-status"></div>
  
  <div class="newsletter-input-group">
    <input type="email" name="email" placeholder="Enter your email" required>
    <button type="submit">Subscribe</button>
  </div>
</form>

<!-- Feedback Form -->
<form data-form-type="feedback">
  <input type="hidden" name="form_type" value="feedback">
  <div class="form-status"></div>
  
  <input type="text" name="name" placeholder="Your name" required>
  <input type="email" name="email" placeholder="Your email" required>
  <textarea name="feedback" placeholder="Your feedback" required></textarea>
  
  <button type="submit">Send Feedback</button>
</form>
```

#### 3. Dynamic Form Creation

```javascript
// Create newsletter form programmatically
NSUTForms.createNewsletterForm('newsletter-container');

// Create feedback form programmatically
NSUTForms.createFeedbackForm('feedback-container');
```

## 📧 Email Templates

The backend automatically generates beautiful HTML email templates based on form type:

### Contact Form Email
- **Subject**: "New Contact Request - NSUT Campus Genie"
- **Color**: Blue gradient header
- **Content**: Contact details + message

### Feedback Form Email
- **Subject**: "New Feedback Submission - NSUT Campus Genie"
- **Color**: Green gradient header
- **Content**: User info + feedback content

### Newsletter Email
- **Subject**: "New Newsletter Subscriber - NSUT Campus Genie"
- **Color**: Orange gradient header
- **Content**: Subscriber details

### Bug Report Email
- **Subject**: "New Bug Report - NSUT Campus Genie"
- **Color**: Red gradient header
- **Content**: User info + bug description

## 🔧 API Endpoints

### POST /send
Main endpoint for all form submissions.

**Request Body:**
```json
{
  "form_type": "contact|feedback|newsletter|bug",
  "name": "User Name",
  "email": "user@example.com",
  "message": "User message",
  "subject": "Optional subject",
  "feedback": "Optional feedback (for feedback forms)"
}
```

**Response (Success):**
```json
{
  "success": true,
  "message": "Email sent successfully",
  "formType": "contact",
  "timestamp": "2025-09-08T12:00:00.000Z"
}
```

**Response (Error):**
```json
{
  "error": "Error message",
  "code": "ERROR_CODE"
}
```

### GET /health
Health check endpoint.

**Response:**
```json
{
  "status": "healthy",
  "timestamp": "2025-09-08T12:00:00.000Z",
  "service": "NSUT Email Backend"
}
```

## 🔒 Security Features

1. **Rate Limiting**: 10 requests per 15 minutes per IP
2. **CORS Protection**: Only allows requests from specified origins
3. **Input Validation**: Email format validation, required field checks
4. **Security Headers**: Helmet.js for security headers
5. **App Password**: Uses Gmail App Password instead of main password
6. **Error Handling**: Doesn't expose sensitive information in production

## 🚨 Troubleshooting

### Common Issues

#### 1. Email Authentication Failed
**Error**: `EMAIL_AUTH_ERROR`
**Solution**: 
- Verify Gmail App Password is correct
- Ensure 2-Factor Authentication is enabled
- Check if App Password was copied correctly (no spaces)

#### 2. Connection Failed
**Error**: Frontend shows "Connection failed"
**Solution**:
- Ensure backend server is running on port 3001
- Check CORS origins in .env file
- Verify frontend is making requests to correct URL

#### 3. Rate Limit Exceeded
**Error**: "Too many email submissions"
**Solution**:
- Wait 15 minutes before trying again
- Adjust `EMAIL_RATE_LIMIT` in .env if needed

#### 4. Form Not Submitting
**Solution**:
- Check browser console for JavaScript errors
- Verify form has proper `form_type` hidden input
- Ensure `forms.js` is loaded after DOM content

### Debug Mode

For development, check server logs for detailed error information:

```bash
# View server logs
cd email-backend
npm start
```

## 📱 Mobile Responsiveness

All forms are responsive and work well on:
- Desktop browsers
- Mobile devices
- Tablets
- Various screen sizes

## 🎯 Testing

### Test Email Functionality

1. **Start both servers**:
   ```bash
   # Terminal 1: Backend
   cd email-backend
   npm start
   
   # Terminal 2: Frontend
   cd ../
   npm run dev
   ```

2. **Test forms**:
   - Contact form on main page
   - Study Hub contact form
   - Newsletter subscriptions
   - Feedback forms

3. **Check email delivery**:
   - Check nsutgenie@gmail.com inbox
   - Verify email formatting
   - Test different form types

### Test Error Handling

1. **Stop backend server**
2. **Submit form** - should show connection error
3. **Start backend**
4. **Test invalid email** - should show validation error

## 🚀 Deployment

### Production Deployment

1. **Update .env for production**:
   ```env
   NODE_ENV=production
   CORS_ORIGINS=https://your-domain.com,https://nsut-genie.netlify.app
   ```

2. **Deploy backend** (Heroku, Railway, etc.)

3. **Update frontend** to use production backend URL:
   ```javascript
   const API_BASE = 'https://your-backend-domain.com';
   ```

### Environment Variables for Production

- `GMAIL_USER`: Production Gmail account
- `GMAIL_APP_PASSWORD`: Production App Password
- `CORS_ORIGINS`: Production frontend URLs
- `EMAIL_RATE_LIMIT`: Production rate limit (e.g., 5)

## 📚 Additional Resources

- [Gmail App Passwords Guide](https://support.google.com/accounts/answer/185833)
- [Nodemailer Documentation](https://nodemailer.com/)
- [Express.js Security](https://expressjs.com/en/advanced/best-practice-security.html)
- [CORS Configuration](https://developer.mozilla.org/en-US/docs/Web/HTTP/CORS)

## 🆘 Support

If you encounter issues:

1. Check server logs for errors
2. Verify email configuration
3. Test with simple curl command:
   ```bash
   curl -X POST http://localhost:3001/send \
     -H "Content-Type: application/json" \
     -d '{"form_type":"contact","name":"Test","email":"test@example.com","message":"Test message"}'
   ```

For additional support, contact the development team or create an issue in the repository.

---

**✅ Setup Complete!** Your NSUT Campus Genie email system is now ready to handle all form submissions across the website.
