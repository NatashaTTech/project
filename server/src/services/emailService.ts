import nodemailer from 'nodemailer';
import { ObjectId } from 'mongodb';
import { database } from '../config/database';

// Email configuration interface
interface EmailConfig {
  service?: string;
  host?: string;
  port?: number;
  secure?: boolean;
  auth: {
    user: string;
    pass: string;
  };
}

// Email template data interfaces
interface JobApplicationEmailData {
  contractorName: string;
  workerName: string;
  jobTitle: string;
  jobDescription: string;
  applicationNote?: string;
  dashboardUrl: string;
}

interface WorkerSelectedEmailData {
  workerName: string;
  contractorName: string;
  jobTitle: string;
  jobDescription: string;
  jobAddress: string;
  startDate: string;
  hourlyRate: number;
  contractorPhone?: string;
  dashboardUrl: string;
}

interface JobFilledEmailData {
  contractorName: string;
  jobTitle: string;
  jobDescription: string;
  jobAddress: string;
  startDate: string;
  hourlyRate: number;
  selectedWorkers: Array<{
    name: string;
    phone?: string;
    skills?: string[];
  }>;
  dashboardUrl: string;
}

class EmailService {
  private transporter: nodemailer.Transporter | null = null;
  private isConfigured: boolean = false;

  constructor() {
    this.initializeTransporter();
  }

  private initializeTransporter() {
    try {
      console.log('Initializing email service...');
      console.log('EMAIL_SERVICE:', process.env.EMAIL_SERVICE);
      console.log('EMAIL_USER:', process.env.EMAIL_USER);
      console.log('EMAIL_PASSWORD:', process.env.EMAIL_PASSWORD ? '[SET]' : '[NOT SET]');
      console.log('SMTP_HOST:', process.env.SMTP_HOST);
      
      const emailConfig: EmailConfig = {
        service: process.env.EMAIL_SERVICE || 'gmail', // gmail, outlook, etc.
        auth: {
          user: process.env.EMAIL_USER || '',
          pass: process.env.EMAIL_PASSWORD || '' // App password for Gmail
        }
      };

      // Alternative SMTP configuration
      if (process.env.SMTP_HOST) {
        emailConfig.host = process.env.SMTP_HOST;
        emailConfig.port = parseInt(process.env.SMTP_PORT || '587');
        emailConfig.secure = process.env.SMTP_SECURE === 'true';
        delete emailConfig.service;
        
        // Add Office365 specific configuration
        if (process.env.SMTP_HOST === 'smtp.office365.com') {
          emailConfig.auth = {
            user: process.env.EMAIL_USER || '',
            pass: process.env.EMAIL_PASSWORD || ''
          };
          console.log('Using Office365 SMTP configuration');
        }
      }

      if (emailConfig.auth.user && emailConfig.auth.pass) {
        this.transporter = nodemailer.createTransport(emailConfig);
        this.isConfigured = true;
        console.log('Email service configured successfully');
      } else {
        console.warn('Email service not configured: Missing EMAIL_USER or EMAIL_PASSWORD');
      }
    } catch (error) {
      console.error('Failed to initialize email service:', error);
    }
  }

  async verifyConnection(): Promise<boolean> {
    if (!this.isConfigured || !this.transporter) return false;
    
    try {
      await this.transporter.verify();
      console.log('Email service connection verified');
      return true;
    } catch (error) {
      console.error('Email service connection failed:', error);
      return false;
    }
  }

  private async sendEmail(to: string, subject: string, html: string, text?: string): Promise<boolean> {
    console.log('Attempting to send email...');
    console.log('To:', to);
    console.log('Subject:', subject);
    console.log('Email service configured:', this.isConfigured);
    
    // Check if emails are disabled
    if (process.env.DISABLE_EMAILS === 'true') {
      console.log('Emails are disabled by DISABLE_EMAILS environment variable, skipping email send');
      return true; // Return true to indicate "success" without actually sending
    }
    
    if (!this.isConfigured || !this.transporter) {
      console.warn('Email service not configured, skipping email send');
      return false;
    }

    try {
      const mailOptions = {
        from: `"WorkCircle" <${process.env.EMAIL_USER}>`,
        to,
        subject,
        html,
        text: text || this.stripHtml(html)
      };

      console.log('Sending email with options:', { from: mailOptions.from, to: mailOptions.to, subject: mailOptions.subject });
      const result = await this.transporter.sendMail(mailOptions);
      console.log('Email sent successfully:', result.messageId);
      return true;
    } catch (error) {
      console.error('Failed to send email:', error);
      return false;
    }
  }

  private stripHtml(html: string): string {
    return html.replace(/<[^>]*>/g, '').replace(/\s+/g, ' ').trim();
  }

  // Email template for job applications
  private generateJobApplicationEmail(data: JobApplicationEmailData): string {
    return `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="utf-8">
        <title>New Job Application - WorkCircle</title>
        <style>
          body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
          .container { max-width: 600px; margin: 0 auto; padding: 20px; }
          .header { background: #2563eb; color: white; padding: 20px; text-align: center; }
          .content { padding: 30px 20px; background: #f9fafb; }
          .job-details { background: white; padding: 20px; border-radius: 8px; margin: 20px 0; }
          .button { display: inline-block; background: #2563eb; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px; margin: 20px 0; }
          .footer { text-align: center; padding: 20px; color: #666; font-size: 14px; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1>🔨 WorkCircle</h1>
            <h2>New Job Application Received</h2>
          </div>
          
          <div class="content">
            <p>Hi ${data.contractorName},</p>
            
            <p><strong>${data.workerName}</strong> has applied for your job posting!</p>
            
            <div class="job-details">
              <h3>${data.jobTitle}</h3>
              <p><strong>Description:</strong> ${data.jobDescription}</p>
              ${data.applicationNote ? `<p><strong>Worker's Note:</strong> "${data.applicationNote}"</p>` : ''}
            </div>
            
            <p>Review their application and select workers for your job circle:</p>
            
            <a href="${data.dashboardUrl}" class="button">View Application</a>
          </div>
          
          <div class="footer">
            <p>Best regards,<br>The WorkCircle Team</p>
            <p>This email was sent because you posted a job on WorkCircle.</p>
          </div>
        </div>
      </body>
      </html>
    `;
  }

  // Email template for job filled notification
  private generateJobFilledEmail(data: JobFilledEmailData): string {
    return `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="utf-8">
        <title>Job Circle Filled - WorkCircle</title>
        <style>
          body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
          .container { max-width: 600px; margin: 0 auto; padding: 20px; }
          .header { background: #2563eb; color: white; padding: 20px; text-align: center; }
          .content { padding: 30px 20px; background: #f0fdf4; }
          .job-details { background: white; padding: 20px; border-radius: 8px; margin: 20px 0; border-left: 4px solid #2563eb; }
          .worker-list { background: white; padding: 20px; border-radius: 8px; margin: 20px 0; }
          .worker-item { padding: 15px; border-bottom: 1px solid #e5e7eb; }
          .worker-item:last-child { border-bottom: none; }
          .button { display: inline-block; background: #2563eb; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px; margin: 20px 0; }
          .footer { text-align: center; padding: 20px; color: #666; font-size: 14px; }
          .success { background: #dcfce7; padding: 15px; border-radius: 6px; border: 1px solid #16a34a; margin: 15px 0; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1>🎉 Job Circle Complete!</h1>
            <h2>Your Crew Has Been Assembled</h2>
          </div>
          
          <div class="content">
            <p>Hi ${data.contractorName},</p>
            
            <div class="success">
              <p><strong>Great news!</strong> Your job circle has been filled with qualified workers ready to get started.</p>
            </div>
            
            <div class="job-details">
              <h3>${data.jobTitle}</h3>
              <p><strong>Description:</strong> ${data.jobDescription}</p>
              <p><strong>Location:</strong> ${data.jobAddress}</p>
              <p><strong>Start Date:</strong> ${data.startDate}</p>
              <p><strong>Pay Rate:</strong> $${data.hourlyRate}/hour</p>
            </div>
            
            <div class="worker-list">
              <h3>Your Selected Workers (${data.selectedWorkers.length}):</h3>
              ${data.selectedWorkers.map(worker => `
                <div class="worker-item">
                  <h4 style="margin: 0 0 8px 0; color: #2563eb;">${worker.name}</h4>
                  ${worker.phone ? `<p style="margin: 4px 0;"><strong>Phone:</strong> ${worker.phone}</p>` : ''}
                  ${worker.skills && worker.skills.length > 0 ? `<p style="margin: 4px 0;"><strong>Skills:</strong> ${worker.skills.join(', ')}</p>` : ''}
                </div>
              `).join('')}
            </div>
            
            <div style="background: #fef3c7; padding: 15px; border-radius: 6px; border: 1px solid #f59e0b; margin: 15px 0;">
              <p><strong>📞 Next Steps:</strong></p>
              <ul style="margin: 8px 0;">
                <li>Contact your workers to confirm details</li>
                <li>Share any additional project information</li>
                <li>Confirm the meeting location and time</li>
              </ul>
            </div>
            
            <a href="${data.dashboardUrl}" class="button">Manage Your Job</a>
          </div>
          
          <div class="footer">
            <p>Best regards,<br>The WorkCircle Team</p>
            <p>Your workers have been notified and should confirm their participation soon.</p>
          </div>
        </div>
      </body>
      </html>
    `;
  }

  // Email template for worker selection
  private generateWorkerSelectedEmail(data: WorkerSelectedEmailData): string {
    return `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="utf-8">
        <title>Congratulations! You've Been Selected - WorkCircle</title>
        <style>
          body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
          .container { max-width: 600px; margin: 0 auto; padding: 20px; }
          .header { background: #059669; color: white; padding: 20px; text-align: center; }
          .content { padding: 30px 20px; background: #f0fdf4; }
          .job-details { background: white; padding: 20px; border-radius: 8px; margin: 20px 0; border-left: 4px solid #059669; }
          .address-box { background: #fef3c7; padding: 15px; border-radius: 6px; margin: 15px 0; border: 1px solid #f59e0b; }
          .button { display: inline-block; background: #059669; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px; margin: 20px 0; }
          .footer { text-align: center; padding: 20px; color: #666; font-size: 14px; }
          .important { background: #fee2e2; padding: 15px; border-radius: 6px; border: 1px solid #ef4444; margin: 15px 0; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1>🎉 Congratulations!</h1>
            <h2>You've Been Selected for a Job</h2>
          </div>
          
          <div class="content">
            <p>Hi ${data.workerName},</p>
            
            <p>Great news! <strong>${data.contractorName}</strong> has selected you for their job:</p>
            
            <div class="job-details">
              <h3>${data.jobTitle}</h3>
              <p><strong>Description:</strong> ${data.jobDescription}</p>
              <p><strong>Start Date:</strong> ${data.startDate}</p>
              <p><strong>Pay Rate:</strong> $${data.hourlyRate}/hour</p>
              ${data.contractorPhone ? `<p><strong>Contractor Phone:</strong> ${data.contractorPhone}</p>` : ''}
            </div>
            
            <div class="address-box">
              <h4>📍 Job Location:</h4>
              <p><strong>${data.jobAddress}</strong></p>
              <p><em>Please arrive on time and ready to work!</em></p>
            </div>
            
            <div class="important">
              <p><strong>⚠️ Important:</strong> Please confirm your participation in your WorkCircle dashboard. The contractor is counting on you!</p>
            </div>
            
            <a href="${data.dashboardUrl}" class="button">Confirm Participation</a>
          </div>
          
          <div class="footer">
            <p>Best regards,<br>The WorkCircle Team</p>
            <p>This email contains the job location. Please keep this information secure.</p>
          </div>
        </div>
      </body>
      </html>
    `;
  }

  // Send job application notification to contractor
  async sendJobApplicationEmail(
    contractorEmail: string,
    contractorName: string,
    workerName: string,
    jobTitle: string,
    jobDescription: string,
    applicationNote?: string
  ): Promise<boolean> {
    const data: JobApplicationEmailData = {
      contractorName,
      workerName,
      jobTitle,
      jobDescription,
      applicationNote,
      dashboardUrl: `${process.env.FRONTEND_URL || 'http://localhost:5173'}/contractor`
    };

    const html = this.generateJobApplicationEmail(data);
    const subject = `New Application: ${workerName} applied for "${jobTitle}"`;

    return this.sendEmail(contractorEmail, subject, html);
  }

  // Send worker selection notification with full address
  async sendWorkerSelectedEmail(
    workerEmail: string,
    workerName: string,
    contractorName: string,
    jobTitle: string,
    jobDescription: string,
    jobAddress: string,
    startDate: string,
    hourlyRate: number,
    contractorPhone?: string
  ): Promise<boolean> {
    const data: WorkerSelectedEmailData = {
      workerName,
      contractorName,
      jobTitle,
      jobDescription,
      jobAddress,
      startDate,
      hourlyRate,
      contractorPhone,
      dashboardUrl: `${process.env.FRONTEND_URL || 'http://localhost:5173'}/laborer`
    };

    const html = this.generateWorkerSelectedEmail(data);
    const subject = `🎉 You've been selected for "${jobTitle}"!`;

    return this.sendEmail(workerEmail, subject, html);
  }

  // Send job filled notification to contractor with all selected workers
  async sendJobFilledEmail(
    contractorEmail: string,
    contractorName: string,
    jobTitle: string,
    jobDescription: string,
    jobAddress: string,
    startDate: string,
    hourlyRate: number,
    selectedWorkers: Array<{
      name: string;
      phone?: string;
      skills?: string[];
    }>
  ): Promise<boolean> {
    const data: JobFilledEmailData = {
      contractorName,
      jobTitle,
      jobDescription,
      jobAddress,
      startDate,
      hourlyRate,
      selectedWorkers,
      dashboardUrl: `${process.env.FRONTEND_URL || 'http://localhost:5173'}/contractor`
    };

    const html = this.generateJobFilledEmail(data);
    const subject = `🎉 Job Circle Complete: "${jobTitle}" is fully staffed!`;

    return this.sendEmail(contractorEmail, subject, html);
  }

  // Helper method to get user email from database
  async getUserEmail(userId: string): Promise<string | null> {
    try {
      const db = database.getDb();
      const user = await db.collection('users').findOne({ _id: new ObjectId(userId) });
      return user?.email || null;
    } catch (error) {
      console.error('Failed to get user email:', error);
      return null;
    }
  }
}

// Export singleton instance
export const emailService = new EmailService();
export default emailService;