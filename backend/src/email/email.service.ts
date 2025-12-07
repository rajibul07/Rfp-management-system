import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import * as nodemailer from 'nodemailer';

@Injectable()
export class EmailService {
    private transporter;

    constructor(private configService: ConfigService) {
        this.transporter = nodemailer.createTransport({
            host: this.configService.get<string>('email.host'),
            port: this.configService.get<number>('email.port'),
            secure: false, // true for 465, false for other ports
            auth: {
                user: this.configService.get<string>('email.user'),
                pass: this.configService.get<string>('email.password'),
            },
        });
    }

    /**
     * Send RFP to a vendor
     */
    async sendRFPToVendor(vendor: any, rfp: any): Promise<boolean> {
        const emailHtml = this.generateRFPEmailTemplate(rfp);

        try {
            await this.transporter.sendMail({
                from: this.configService.get<string>('email.from'),
                to: vendor.email,
                subject: `RFP: ${rfp.title}`,
                html: emailHtml,
            });
            return true;
        } catch (error) {
            console.error(`Failed to send email to ${vendor.email}:`, error);
            return false;
        }
    }

    /**
     * Send RFP to multiple vendors
     */
    async sendRFPToVendors(vendors: any[], rfp: any): Promise<{
        sent: string[];
        failed: string[];
    }> {
        const results = {
            sent: [],
            failed: [],
        };

        for (const vendor of vendors) {
            const success = await this.sendRFPToVendor(vendor, rfp);
            if (success) {
                results.sent.push(vendor.email);
            } else {
                results.failed.push(vendor.email);
            }
        }

        return results;
    }

    /**
     * Generate professional HTML email template for RFP
     */
    private generateRFPEmailTemplate(rfp: any): string {
        const requirementsList = rfp.requirements?.items
            ? rfp.requirements.items
                .map(
                    (item) =>
                        `<li><strong>${item.item}</strong> - Quantity: ${item.quantity}${item.specifications ? ` (${item.specifications})` : ''
                        }</li>`,
                )
                .join('')
            : '';

        return `
<!DOCTYPE html>
<html>
<head>
  <style>
    body {
      font-family: Arial, sans-serif;
      line-height: 1.6;
      color: #333;
      max-width: 800px;
      margin: 0 auto;
      padding: 20px;
    }
    .header {
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      color: white;
      padding: 30px;
      border-radius: 10px 10px 0 0;
    }
    .content {
      background: #f8f9fa;
      padding: 30px;
      border-radius: 0 0 10px 10px;
    }
    .section {
      background: white;
      padding: 20px;
      margin: 15px 0;
      border-radius: 8px;
      box-shadow: 0 2px 4px rgba(0,0,0,0.1);
    }
    .section h2 {
      color: #667eea;
      margin-top: 0;
    }
    .info-row {
      display: flex;
      justify-content: space-between;
      padding: 10px 0;
      border-bottom: 1px solid #eee;
    }
    .info-row:last-child {
      border-bottom: none;
    }
    .footer {
      text-align: center;
      color: #666;
      padding: 20px;
      font-size: 14px;
    }
    ul {
      padding-left: 20px;
    }
    li {
      margin: 10px 0;
    }
  </style>
</head>
<body>
  <div class="header">
    <h1>Request for Proposal</h1>
    <p style="margin: 0; opacity: 0.9;">You have been invited to submit a proposal</p>
  </div>
  
  <div class="content">
    <div class="section">
      <h2>${rfp.title}</h2>
      <p>${rfp.description}</p>
    </div>

    <div class="section">
      <h2>Project Details</h2>
      <div class="info-row">
        <span><strong>Budget:</strong></span>
        <span>${rfp.budget ? `$${Number(rfp.budget).toLocaleString()}` : 'Contact for details'}</span>
      </div>
      <div class="info-row">
        <span><strong>Delivery Timeline:</strong></span>
        <span>${rfp.deliveryTimeline || 'To be discussed'}</span>
      </div>
      ${rfp.requirements?.paymentTerms
                ? `
      <div class="info-row">
        <span><strong>Payment Terms:</strong></span>
        <span>${rfp.requirements.paymentTerms}</span>
      </div>
      `
                : ''
            }
      ${rfp.requirements?.warranty
                ? `
      <div class="info-row">
        <span><strong>Warranty:</strong></span>
        <span>${rfp.requirements.warranty}</span>
      </div>
      `
                : ''
            }
    </div>

    ${requirementsList
                ? `
    <div class="section">
      <h2>Requirements</h2>
      <ul>
        ${requirementsList}
      </ul>
    </div>
    `
                : ''
            }

    <div class="section">
      <h2>How to Respond</h2>
      <p>Please reply to this email with your proposal including:</p>
      <ul>
        <li>Detailed pricing breakdown</li>
        <li>Proposed delivery timeline</li>
        <li>Payment terms</li>
        <li>Warranty information</li>
        <li>Any additional information about your offering</li>
      </ul>
    </div>
  </div>

  <div class="footer">
    <p>This is an automated RFP notification. Please respond directly to this email with your proposal.</p>
  </div>
</body>
</html>
    `;
    }

    /**
     * Test email configuration
     */
    async testEmailConfig(): Promise<boolean> {
        try {
            await this.transporter.verify();
            return true;
        } catch (error) {
            console.error('Email configuration test failed:', error);
            return false;
        }
    }
}
