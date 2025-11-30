"use server";

import { proofreadRequest, type ProofreadRequestOutput } from "@/ai/flows/proofread-request";

export async function handleProofread(formData: { requestType: string; requestText: string; }): Promise<ProofreadRequestOutput> {
    // In a real app, you would fetch the policyText based on requestType
    const policyText = "All leave requests must be submitted at least 2 weeks in advance, except for medical emergencies which require a doctor's note.";

    try {
        const result = await proofreadRequest({
            requestType: formData.requestType,
            requestText: formData.requestText,
            policyText: policyText,
        });

        return result;
    } catch (error) {
        console.error("AI proofreading failed:", error);
        // Return a structured error response
        return {
            proofreadText: formData.requestText,
            suggestions: ["The AI proofreader is currently unavailable. Please try again later."],
            policyCompliance: false,
            complianceExplanation: "Could not verify policy compliance due to a system error.",
        };
    }
}
