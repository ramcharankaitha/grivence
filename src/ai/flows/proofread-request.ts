'use server';

/**
 * @fileOverview A tool that proofreads user requests for grammar, spelling, tone, and policy compliance.
 *
 * - proofreadRequest - A function that handles the proofreading process.
 * - ProofreadRequestInput - The input type for the proofreadRequest function.
 * - ProofreadRequestOutput - The return type for the proofreadRequest function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const ProofreadRequestInputSchema = z.object({
  requestText: z.string().describe('The text of the request to be proofread.'),
  requestType: z.string().describe('The type of the request (e.g., leave, medical).'),
  policyText: z.string().optional().describe('The relevant policy text for the request type, if any.'),
});
export type ProofreadRequestInput = z.infer<typeof ProofreadRequestInputSchema>;

const ProofreadRequestOutputSchema = z.object({
  proofreadText: z.string().describe('The proofread text of the request.'),
  suggestions: z.array(z.string()).describe('Suggestions for improving the request.'),
  policyCompliance: z.boolean().describe('Whether the request complies with the relevant policy.'),
  complianceExplanation: z.string().optional().describe('Explanation of policy compliance or non-compliance.'),
});
export type ProofreadRequestOutput = z.infer<typeof ProofreadRequestOutputSchema>;

export async function proofreadRequest(input: ProofreadRequestInput): Promise<ProofreadRequestOutput> {
  return proofreadRequestFlow(input);
}

const proofreadRequestPrompt = ai.definePrompt({
  name: 'proofreadRequestPrompt',
  input: {schema: ProofreadRequestInputSchema},
  output: {schema: ProofreadRequestOutputSchema},
  prompt: `You are a helpful assistant that proofreads user requests for grammar, spelling, tone, and policy compliance.

  Instructions:
  1.  Correct any grammar and spelling errors in the request text.
  2.  Ensure the tone of the request is appropriate and professional.
  3.  If policyText is provided, ensure the request complies with the provided policy.

  Output the proofread text, suggestions for improvement, policy compliance status, and a compliance explanation if necessary.

  Request Type: {{{requestType}}}
  Request Text: {{{requestText}}}
  Policy Text: {{{policyText}}}

  Output:
  `,
});

const proofreadRequestFlow = ai.defineFlow(
  {
    name: 'proofreadRequestFlow',
    inputSchema: ProofreadRequestInputSchema,
    outputSchema: ProofreadRequestOutputSchema,
  },
  async input => {
    const {output} = await proofreadRequestPrompt(input);
    return output!;
  }
);
