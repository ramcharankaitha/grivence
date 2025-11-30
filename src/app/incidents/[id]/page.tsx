
"use client";

import { IncidentViewer } from "./incident-viewer";
import { getIncidentById } from "@/lib/storage";
import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import type { Incident } from "@/lib/data";

export default function IncidentReportPage() {
  const [incident, setIncident] = useState<Incident | null>(null);
  const params = useParams();
  const id = params.id as string;

  useEffect(() => {
    if (id) {
      const fetchedIncident = getIncidentById(id);
      setIncident(fetchedIncident);
    }
  }, [id]);

  return <IncidentViewer incident={incident} />;
}
