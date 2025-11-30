
'use server';

/**
 * @fileOverview An AI flow to test SMTP email credentials.
 * 
 * - testEmailConnection - A function that takes SMTP settings and verifies them.
 * - TestEmailInput - The input type for the testEmailConnection function.
 * - TestEmailOutput - The return type for the testEmailConnection function.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';
import nodemailer from 'nodemailer';

const TestEmailInputSchema = z.object({
  serviceType: z.enum(['app_password', 'smtp']),
  email: z.string().email(),
  passcode: z.string().optional(),
  smtpServer: z.string().optional(),
  smtpPort: z.number().optional(),
  smtpUsername: z.string().optional(),
  smtpPassword: z.string().optional(),
  encryption: z.enum(['none', 'ssl', 'starttls']).optional(),
});
export type TestEmailInput = z.infer<typeof TestEmailInputSchema>;

const TestEmailOutputSchema = z.object({
  success: z.boolean(),
  message: z.string(),
});
export type TestEmailOutput = z.infer<typeof TestEmailOutputSchema>;

export async function testEmailConnection(input: TestEmailInput): Promise<TestEmailOutput> {
  return testEmailConnectionFlow(input);
}

const testEmailConnectionFlow = ai.defineFlow(
    {
        name: 'testEmailConnectionFlow',
        inputSchema: TestEmailInputSchema,
        outputSchema: TestEmailOutputSchema,
    },
    async (config) => {
        let transporterOptions: any;

        if (config.serviceType === 'app_password') {
            transporterOptions = {
                host: 'smtp.gmail.com',
                port: 465,
                secure: true, // use SSL
                auth: {
                    user: config.email,
                    pass: config.passcode,
                },
            };
        } else {
             const port = config.smtpPort || 587;
             const secure = port === 465; // SSL is typically on port 465

             transporterOptions = {
                host: config.smtpServer,
                port: port,
                secure: secure,
                auth: {
                    user: config.smtpUsername,
                    pass: config.smtpPassword,
                },
                tls: {
                    // do not fail on invalid certs
                    rejectUnauthorized: false
                }
            };
        }

        const transporter = nodemailer.createTransport(transporterOptions);

        try {
            await transporter.verify();
            return {
                success: true,
                message: "Connection successful! SMTP configuration is valid.",
            };
        } catch (error: any) {
             return {
                success: false,
                message: `Connection failed: ${error.message}`,
            };
        }
    }
);
