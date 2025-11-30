
"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { getSurveyById } from "@/lib/storage";
import type { FeedbackSurvey } from "@/lib/data";
import { SurveyForm } from "../../survey-form";

export default function EditSurveyPage() {
    const params = useParams();
    const [survey, setSurvey] = useState<FeedbackSurvey | null>(null);
    const id = params.id as string;

    useEffect(() => {
        if(id) {
            const existingSurvey = getSurveyById(id);
            setSurvey(existingSurvey);
        }
    }, [id]);

    if (!survey) {
        return (
            <div className="flex items-center justify-center h-full">
                <p>Loading survey data...</p>
            </div>
        );
    }
    
    return <SurveyForm existingSurvey={survey} />;
}

    