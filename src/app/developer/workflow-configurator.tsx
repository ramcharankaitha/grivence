
"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Trash, PlusCircle, Save, History } from "lucide-react";
import { roleDetails } from "@/components/user-nav";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export interface Workflow {
  id: string;
  title: string;
  steps: string[];
  sla: number; // Service Level Agreement in days
}

interface WorkflowConfiguratorProps {
  workflow: Workflow;
  onSave: (workflow: Workflow) => void;
}

// All available roles that can be part of a workflow
const availableRoles = [
    "Faculty Advisor", 
    "Head of Department", 
    "Admin", 
    "Accounts Department", 
    "HOD",
    "Certification Officer",
    ...Object.values(roleDetails).map(r => r.name)
];
// Remove duplicates
const uniqueRoles = [...new Set(availableRoles)];


export function WorkflowConfigurator({ workflow, onSave }: WorkflowConfiguratorProps) {
  const [steps, setSteps] = useState<string[]>(workflow.steps);
  const [newStep, setNewStep] = useState("");
  const [sla, setSla] = useState(workflow.sla);

  const handleAddStep = () => {
    if (newStep && !steps.includes(newStep)) {
      setSteps([...steps, newStep]);
      setNewStep("");
    }
  };

  const handleRemoveStep = (indexToRemove: number) => {
    setSteps(steps.filter((_, index) => index !== indexToRemove));
  };

  const handleSave = () => {
    onSave({ ...workflow, steps, sla });
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Approval Sequence</CardTitle>
          <CardDescription>This is the ordered list of roles that must approve the request.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {steps.length > 0 ? (
            <div className="space-y-2">
              {steps.map((step, index) => (
                <div key={index} className="flex items-center gap-2">
                  <div className="flex-grow flex items-center gap-2 p-2 border rounded-md bg-muted/50">
                    <span className="font-mono text-xs bg-primary text-primary-foreground h-5 w-5 flex items-center justify-center rounded-full">{index + 1}</span>
                    <span>{step}</span>
                  </div>
                  <Button variant="ghost" size="icon" onClick={() => handleRemoveStep(index)}>
                    <Trash className="h-4 w-4 text-destructive" />
                  </Button>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-sm text-muted-foreground text-center p-4 border border-dashed rounded-md">No approval steps defined.</p>
          )}
        </CardContent>
      </Card>
      
      <div className="space-y-2">
        <h4 className="font-medium">Add New Step</h4>
        <div className="flex items-center gap-2">
          <Select value={newStep} onValueChange={setNewStep}>
            <SelectTrigger>
              <SelectValue placeholder="Select a role to add" />
            </SelectTrigger>
            <SelectContent>
              {uniqueRoles.map(role => (
                <SelectItem key={role} value={role} disabled={steps.includes(role)}>
                  {role}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Button onClick={handleAddStep} disabled={!newStep}>
            <PlusCircle className="mr-2 h-4 w-4" />
            Add
          </Button>
        </div>
      </div>

       <div className="space-y-2">
        <Label htmlFor="sla" className="font-medium flex items-center gap-2">
            <History className="h-4 w-4" />
            Service Level Agreement (SLA)
        </Label>
        <div className="flex items-center gap-2">
            <Input 
                id="sla" 
                type="number" 
                value={sla}
                onChange={(e) => setSla(Number(e.target.value))}
                className="w-24"
            />
            <span className="text-sm text-muted-foreground">days</span>
        </div>
      </div>

      <div className="flex justify-end">
        <Button onClick={handleSave}>
          <Save className="mr-2 h-4 w-4" />
          Save Workflow
        </Button>
      </div>
    </div>
  );
}

    