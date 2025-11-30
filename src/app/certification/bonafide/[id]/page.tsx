
"use client";

import { DocumentViewer } from "./document-viewer";
import { getRequestById } from "@/lib/storage";
import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import type { UserRequest } from "@/lib/data";

export default function BonafideDocumentPage() {
  const [request, setRequest] = useState<UserRequest | null>(null);
  const params = useParams();
  const id = params.id as string;

  useEffect(() => {
    if (id) {
      const fetchedRequest = getRequestById(id);
      setRequest(fetchedRequest);
    }
  }, [id]);

  return <DocumentViewer request={request} />;
}

    