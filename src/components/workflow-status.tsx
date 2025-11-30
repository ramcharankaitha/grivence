
"use client";

import { CheckCircle, Clock, XCircle, MoreHorizontal, ArrowDown, History } from "lucide-react";
import type { UserRequest, WorkflowStep, WorkflowHistoryLog } from "@/lib/data";
import { getStatusClass } from "@/lib/data";
import { Badge } from "./ui/badge";

export function WorkflowStatus({ request }: { request: UserRequest }) {
  if (!request.workflow || request.workflow.length === 0) {
    return (
      <div className="p-4 text-center text-sm text-muted-foreground border rounded-lg">
        No workflow information available for this request.
      </div>
    );
  }

  const renderIcon = (status: WorkflowStep['status']) => {
    switch (status) {
      case 'Approved':
        return <CheckCircle className="h-5 w-5 text-green-500" />;
      case 'Pending':
        return <Clock className="h-5 w-5 text-yellow-500" />;
      case 'Rejected':
        return <XCircle className="h-5 w-5 text-red-500" />;
      default:
        return <MoreHorizontal className="h-5 w-5 text-gray-400" />;
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h4 className="font-semibold text-sm mb-2">Approval Status</h4>
        <div className="space-y-4">
          {request.workflow.map((step, index) => (
            <div key={index} className="flex items-start gap-4">
              <div className="flex flex-col items-center">
                <div className="flex h-8 w-8 items-center justify-center rounded-full bg-muted">
                  {renderIcon(step.status)}
                </div>
                {index < request.workflow!.length - 1 && (
                  <div className="h-6 w-px bg-border" />
                )}
              </div>
              <div className="pt-1">
                <p className="font-medium">{step.role}</p>
                <Badge variant="outline" className={`mt-1 ${getStatusClass(step.status)}`}>{step.status}</Badge>
                {step.approverName && (
                  <p className="text-xs text-muted-foreground mt-1">
                    by {step.approverName} on {step.timestamp ? new Date(step.timestamp).toLocaleDateString() : ''}
                  </p>
                )}
                 {step.rejectionReason && (
                    <p className="text-xs text-destructive mt-1 italic">
                        Reason: {step.rejectionReason}
                    </p>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
      
      {request.workflowHistory && request.workflowHistory.length > 0 && (
         <div>
            <h4 className="font-semibold text-sm mb-2 flex items-center gap-2">
                <History className="h-4 w-4" />
                Workflow History
            </h4>
            <div className="space-y-2 text-xs text-muted-foreground border-l-2 pl-4 ml-4">
                {request.workflowHistory.map((log, index) => (
                    <div key={index}>
                        <p><strong>{new Date(log.timestamp).toLocaleString()}:</strong> {log.changeDescription} by {log.changedBy}</p>
                    </div>
                ))}
            </div>
        </div>
      )}
    </div>
  );
}
