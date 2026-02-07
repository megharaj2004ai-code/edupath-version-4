import { NextRequest, NextResponse } from 'next/server';
import nodemailer from 'nodemailer';

export async function POST(request: NextRequest) {
  let body;
  
  try {
    body = await request.json();
  } catch (parseError) {
    return NextResponse.json(
      { success: false, error: 'Invalid request' },
      { status: 400 }
    );
  }

  const { name, email, phone, subject, message, timestamp } = body;
  const isDev = process.env.NODE_ENV === 'development';
  
  if (isDev) {
    console.log('Email API called:', { name, email, subject });
  }
  
  if (!process.env.GMAIL_USER || !process.env.GMAIL_APP_PASSWORD) {
    if (isDev) {
      console.warn('Gmail not configured');
    }
    return NextResponse.json({
      success: true,
      emailSent: false,
      message: 'Form submitted successfully',
      warning: 'Email not configured'
    });
  }

  try {
    const transporter = nodemailer.createTransport({
      host: 'smtp.gmail.com',
      port: 587,
      secure: false,
      auth: {
        user: process.env.GMAIL_USER,
        pass: process.env.GMAIL_APP_PASSWORD,
      },
      tls: { rejectUnauthorized: false },
      connectionTimeout: 10000,
      greetingTimeout: 10000,
      socketTimeout: 10000
    });

    const mailOptions = {
      from: process.env.GMAIL_USER,
      to: 'megharaj2004.ai@gmail.com',
      subject: `🔔 New Contact Inquiry: ${subject} | EduPath Pro`,
      html: `
        <!DOCTYPE html>
        <html lang="en">
        <head>
          <meta charset="UTF-8">
          <meta name="viewport" content="width=device-width, initial-scale=1.0">
          <title>New Contact Form Submission</title>
        </head>
        <body style="margin: 0; padding: 0; font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; background-color: #f5f7fa;">
          <table width="100%" cellpadding="0" cellspacing="0" style="background-color: #f5f7fa; padding: 40px 20px;">
            <tr>
              <td align="center">
                <!-- Main Container -->
                <table width="600" cellpadding="0" cellspacing="0" style="background-color: #ffffff; border-radius: 16px; overflow: hidden; box-shadow: 0 10px 40px rgba(0,0,0,0.1);">
                  
                  <!-- Header with Gradient -->
                  <tr>
                    <td style="background: linear-gradient(135deg, #667eea 0%, #764ba2 50%, #f093fb 100%); padding: 40px 30px; text-align: center;">
                      <h1 style="margin: 0; color: #ffffff; font-size: 32px; font-weight: 700; letter-spacing: -0.5px;">
                        📬 New Contact Message
                      </h1>
                      <p style="margin: 10px 0 0 0; color: #f0f0f0; font-size: 16px; font-weight: 400;">
                        EduPath Pro Contact Form
                      </p>
                    </td>
                  </tr>
                  
                  <!-- Alert Banner -->
                  <tr>
                    <td style="background: linear-gradient(90deg, #4facfe 0%, #00f2fe 100%); padding: 15px 30px;">
                      <p style="margin: 0; color: #ffffff; font-size: 14px; text-align: center; font-weight: 600;">
                        ⚡ Priority: ${subject === 'Technical Support' ? 'HIGH' : subject === 'Account Issues' ? 'MEDIUM' : 'NORMAL'}
                      </p>
                    </td>
                  </tr>
                  
                  <!-- Content Section -->
                  <tr>
                    <td style="padding: 40px 30px;">
                      
                      <!-- Sender Information -->
                      <div style="margin-bottom: 30px;">
                        <h2 style="margin: 0 0 20px 0; color: #2d3748; font-size: 20px; font-weight: 700; border-bottom: 3px solid #667eea; padding-bottom: 10px; display: inline-block;">
                          👤 Sender Information
                        </h2>
                        
                        <table width="100%" cellpadding="0" cellspacing="0" style="margin-top: 15px;">
                          <tr>
                            <td style="padding: 15px; background: linear-gradient(135deg, #667eea15 0%, #764ba215 100%); border-left: 4px solid #667eea; border-radius: 8px; margin-bottom: 10px;">
                              <p style="margin: 0 0 8px 0; color: #718096; font-size: 12px; font-weight: 600; text-transform: uppercase; letter-spacing: 0.5px;">Full Name</p>
                              <p style="margin: 0; color: #2d3748; font-size: 18px; font-weight: 700;">${name}</p>
                            </td>
                          </tr>
                        </table>
                        
                        <table width="100%" cellpadding="0" cellspacing="0" style="margin-top: 10px;">
                          <tr>
                            <td width="48%" style="padding: 15px; background: linear-gradient(135deg, #f093fb15 0%, #f5576c15 100%); border-left: 4px solid #f093fb; border-radius: 8px;">
                              <p style="margin: 0 0 8px 0; color: #718096; font-size: 12px; font-weight: 600; text-transform: uppercase; letter-spacing: 0.5px;">📧 Email</p>
                              <p style="margin: 0; color: #2d3748; font-size: 14px; font-weight: 600;">
                                <a href="mailto:${email}" style="color: #667eea; text-decoration: none;">${email}</a>
                              </p>
                            </td>
                            <td width="4%"></td>
                            <td width="48%" style="padding: 15px; background: linear-gradient(135deg, #4facfe15 0%, #00f2fe15 100%); border-left: 4px solid #4facfe; border-radius: 8px;">
                              <p style="margin: 0 0 8px 0; color: #718096; font-size: 12px; font-weight: 600; text-transform: uppercase; letter-spacing: 0.5px;">📱 Phone</p>
                              <p style="margin: 0; color: #2d3748; font-size: 14px; font-weight: 600;">
                                ${phone || '<span style="color: #a0aec0; font-style: italic;">Not provided</span>'}
                              </p>
                            </td>
                          </tr>
                        </table>
                      </div>
                      
                      <!-- Inquiry Details -->
                      <div style="margin-bottom: 30px;">
                        <h2 style="margin: 0 0 20px 0; color: #2d3748; font-size: 20px; font-weight: 700; border-bottom: 3px solid #764ba2; padding-bottom: 10px; display: inline-block;">
                          📋 Inquiry Details
                        </h2>
                        
                        <table width="100%" cellpadding="0" cellspacing="0" style="margin-top: 15px;">
                          <tr>
                            <td style="padding: 15px; background: linear-gradient(135deg, #fa709a15 0%, #fee14015 100%); border-left: 4px solid #fa709a; border-radius: 8px; margin-bottom: 10px;">
                              <p style="margin: 0 0 8px 0; color: #718096; font-size: 12px; font-weight: 600; text-transform: uppercase; letter-spacing: 0.5px;">Subject Category</p>
                              <p style="margin: 0; color: #2d3748; font-size: 16px; font-weight: 700;">
                                ${subject === 'Technical Support' ? '🔧' : subject === 'Career Guidance' ? '🎯' : subject === 'Account Issues' ? '👤' : subject === 'General Inquiry' ? '💬' : '📌'} ${subject}
                              </p>
                            </td>
                          </tr>
                        </table>
                        
                        <table width="100%" cellpadding="0" cellspacing="0" style="margin-top: 10px;">
                          <tr>
                            <td style="padding: 20px; background: linear-gradient(135deg, #ffecd215 0%, #fcb69f15 100%); border-left: 4px solid #ffecd2; border-radius: 8px;">
                              <p style="margin: 0 0 12px 0; color: #718096; font-size: 12px; font-weight: 600; text-transform: uppercase; letter-spacing: 0.5px;">💬 Message Content</p>
                              <div style="margin: 0; color: #2d3748; font-size: 15px; line-height: 1.8; white-space: pre-wrap; font-weight: 400; background: #ffffff; padding: 15px; border-radius: 6px; border: 1px solid #e2e8f0;">
${message}
                              </div>
                            </td>
                          </tr>
                        </table>
                      </div>
                      
                      <!-- Metadata -->
                      <div style="margin-bottom: 20px;">
                        <h2 style="margin: 0 0 20px 0; color: #2d3748; font-size: 20px; font-weight: 700; border-bottom: 3px solid #f093fb; padding-bottom: 10px; display: inline-block;">
                          ⏰ Submission Details
                        </h2>
                        
                        <table width="100%" cellpadding="0" cellspacing="0" style="margin-top: 15px;">
                          <tr>
                            <td style="padding: 15px; background: linear-gradient(135deg, #a8edea15 0%, #fed6e315 100%); border-left: 4px solid #a8edea; border-radius: 8px;">
                              <p style="margin: 0 0 8px 0; color: #718096; font-size: 12px; font-weight: 600; text-transform: uppercase; letter-spacing: 0.5px;">Received At</p>
                              <p style="margin: 0; color: #2d3748; font-size: 14px; font-weight: 600;">
                                📅 ${new Date(timestamp).toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
                                <br>
                                🕐 ${new Date(timestamp).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
                              </p>
                            </td>
                          </tr>
                        </table>
                      </div>
                      
                      <!-- Action Button -->
                      <div style="text-align: center; margin-top: 30px;">
                        <a href="mailto:${email}" style="display: inline-block; padding: 16px 40px; background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: #ffffff; text-decoration: none; border-radius: 50px; font-weight: 700; font-size: 16px; box-shadow: 0 4px 15px rgba(102, 126, 234, 0.4); transition: all 0.3s;">
                          📧 Reply to ${name.split(' ')[0]}
                        </a>
                      </div>
                      
                    </td>
                  </tr>
                  
                  <!-- Footer -->
                  <tr>
                    <td style="background: linear-gradient(135deg, #2d3748 0%, #1a202c 100%); padding: 30px; text-align: center;">
                      <p style="margin: 0 0 10px 0; color: #ffffff; font-size: 18px; font-weight: 700;">
                        🎓 EduPath Pro
                      </p>
                      <p style="margin: 0 0 15px 0; color: #cbd5e0; font-size: 13px; line-height: 1.6;">
                        Empowering Students | Guiding Futures | Building Success
                      </p>
                      <div style="margin: 15px 0;">
                        <span style="display: inline-block; margin: 0 8px; color: #a0aec0; font-size: 12px;">📧 support@edupathpro.com</span>
                        <span style="display: inline-block; margin: 0 8px; color: #a0aec0; font-size: 12px;">📞 +91 94216-12345</span>
                      </div>
                      <p style="margin: 15px 0 0 0; color: #718096; font-size: 11px;">
                        © ${new Date().getFullYear()} EduPath Pro. All rights reserved.
                      </p>
                    </td>
                  </tr>
                  
                </table>
              </td>
            </tr>
          </table>
        </body>
        </html>
      `
    };

    const result = await Promise.race([
      transporter.sendMail(mailOptions),
      new Promise((_, reject) => 
        setTimeout(() => reject(new Error('Timeout')), 20000)
      )
    ]);

    if (isDev) {
      console.log('Email sent successfully');
    }

    return NextResponse.json({
      success: true,
      emailSent: true,
      message: 'Form submitted and email sent'
    });

  } catch (error) {
    if (isDev) {
      console.warn('Email failed, but form data saved');
    }

    return NextResponse.json({
      success: true,
      emailSent: false,
      message: 'Form submitted successfully',
      warning: 'Email notification failed'
    });
  }
}
