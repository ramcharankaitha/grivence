"use client";

import { useEffect, useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { 
    Palette, 
    Save, 
    Eye, 
    Upload, 
    Download,
    Image,
    Type,
    Layout,
    Monitor,
    Smartphone
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { 
    getBrandingSettings, 
    saveBrandingSettings 
} from "@/lib/storage";
import type { BrandingSettings } from "@/lib/data";

export default function BrandingPage() {
    const [branding, setBranding] = useState<BrandingSettings>({
        logoUrl: "",
        primaryColor: "#3b82f6",
        secondaryColor: "#64748b",
        accentColor: "#f59e0b",
        fontFamily: "Inter",
        headerText: "VJIT Student Portal",
        footerText: "© 2024 VJIT. All rights reserved.",
        designedBy: "Designed and Developed by Nextlinkers Team",
        customCSS: "",
        customHTML: "",
        theme: "light"
    });
    const [previewMode, setPreviewMode] = useState<"desktop" | "mobile">("desktop");
    const { toast } = useToast();

    useEffect(() => {
        loadBrandingSettings();
    }, []);

    const loadBrandingSettings = () => {
        const settings = getBrandingSettings();
        if (settings) {
            setBranding(settings);
        }
    };

    const saveSettings = () => {
        saveBrandingSettings(branding);
        toast({
            title: "Success",
            description: "Branding settings saved successfully!",
        });
    };

    const resetToDefault = () => {
        const defaultSettings: BrandingSettings = {
            logoUrl: "",
            primaryColor: "#3b82f6",
            secondaryColor: "#64748b",
            accentColor: "#f59e0b",
            fontFamily: "Inter",
            headerText: "VJIT Student Portal",
            footerText: "© 2024 VJIT. All rights reserved.",
            designedBy: "Designed and Developed by Nextlinkers Team",
            customCSS: "",
            customHTML: "",
            theme: "light"
        };
        setBranding(defaultSettings);
        saveBrandingSettings(defaultSettings);
        toast({
            title: "Success",
            description: "Branding settings reset to default!",
        });
    };

    const exportSettings = () => {
        const dataStr = JSON.stringify(branding, null, 2);
        const dataBlob = new Blob([dataStr], { type: 'application/json' });
        const url = URL.createObjectURL(dataBlob);
        const link = document.createElement('a');
        link.href = url;
        link.download = 'branding-settings.json';
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        URL.revokeObjectURL(url);
    };

    const importSettings = (event: React.ChangeEvent<HTMLInputElement>) => {
        const file = event.target.files?.[0];
        if (file) {
            const reader = new FileReader();
            reader.onload = (e) => {
                try {
                    const importedSettings = JSON.parse(e.target?.result as string);
                    setBranding(importedSettings);
                    toast({
                        title: "Success",
                        description: "Branding settings imported successfully!",
                    });
                } catch (error) {
                    toast({
                        title: "Error",
                        description: "Invalid file format. Please select a valid JSON file.",
                        variant: "destructive",
                    });
                }
            };
            reader.readAsText(file);
        }
    };

    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-3xl font-bold">Branding & Customization</h1>
                    <p className="text-muted-foreground">Customize the appearance and branding of your portal</p>
                </div>
                <div className="flex space-x-2">
                    <Button variant="outline" onClick={exportSettings}>
                        <Download className="h-4 w-4 mr-2" />
                        Export
                    </Button>
                    <Button variant="outline" onClick={resetToDefault}>
                        Reset
                    </Button>
                    <Button onClick={saveSettings}>
                        <Save className="h-4 w-4 mr-2" />
                        Save Changes
                    </Button>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Settings Panel */}
                <div className="space-y-6">
                    {/* Logo & Header */}
                    <Card>
                        <CardHeader>
                            <CardTitle className="flex items-center space-x-2">
                                <Image className="h-5 w-5" />
                                <span>Logo & Header</span>
                            </CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            <div className="space-y-2">
                                <Label htmlFor="logoUrl">Logo URL</Label>
                                <Input
                                    id="logoUrl"
                                    placeholder="https://example.com/logo.png"
                                    value={branding.logoUrl}
                                    onChange={(e) => setBranding({ ...branding, logoUrl: e.target.value })}
                                />
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="headerText">Header Text</Label>
                                <Input
                                    id="headerText"
                                    placeholder="Your Institution Name"
                                    value={branding.headerText}
                                    onChange={(e) => setBranding({ ...branding, headerText: e.target.value })}
                                />
                            </div>
                        </CardContent>
                    </Card>

                    {/* Color Scheme */}
                    <Card>
                        <CardHeader>
                            <CardTitle className="flex items-center space-x-2">
                                <Palette className="h-5 w-5" />
                                <span>Color Scheme</span>
                            </CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                                <div className="space-y-2">
                                    <Label htmlFor="primaryColor">Primary Color</Label>
                                    <div className="flex space-x-2">
                                        <Input
                                            id="primaryColor"
                                            type="color"
                                            value={branding.primaryColor}
                                            onChange={(e) => setBranding({ ...branding, primaryColor: e.target.value })}
                                            className="w-16 h-10"
                                        />
                                        <Input
                                            value={branding.primaryColor}
                                            onChange={(e) => setBranding({ ...branding, primaryColor: e.target.value })}
                                            className="flex-1"
                                        />
                                    </div>
                                </div>
                                <div className="space-y-2">
                                    <Label htmlFor="secondaryColor">Secondary Color</Label>
                                    <div className="flex space-x-2">
                                        <Input
                                            id="secondaryColor"
                                            type="color"
                                            value={branding.secondaryColor}
                                            onChange={(e) => setBranding({ ...branding, secondaryColor: e.target.value })}
                                            className="w-16 h-10"
                                        />
                                        <Input
                                            value={branding.secondaryColor}
                                            onChange={(e) => setBranding({ ...branding, secondaryColor: e.target.value })}
                                            className="flex-1"
                                        />
                                    </div>
                                </div>
                                <div className="space-y-2">
                                    <Label htmlFor="accentColor">Accent Color</Label>
                                    <div className="flex space-x-2">
                                        <Input
                                            id="accentColor"
                                            type="color"
                                            value={branding.accentColor}
                                            onChange={(e) => setBranding({ ...branding, accentColor: e.target.value })}
                                            className="w-16 h-10"
                                        />
                                        <Input
                                            value={branding.accentColor}
                                            onChange={(e) => setBranding({ ...branding, accentColor: e.target.value })}
                                            className="flex-1"
                                        />
                                    </div>
                                </div>
                            </div>
                        </CardContent>
                    </Card>

                    {/* Typography */}
                    <Card>
                        <CardHeader>
                            <CardTitle className="flex items-center space-x-2">
                                <Type className="h-5 w-5" />
                                <span>Typography</span>
                            </CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            <div className="space-y-2">
                                <Label htmlFor="fontFamily">Font Family</Label>
                                <Select value={branding.fontFamily} onValueChange={(value) => setBranding({ ...branding, fontFamily: value })}>
                                    <SelectTrigger>
                                        <SelectValue />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="Inter">Inter</SelectItem>
                                        <SelectItem value="Roboto">Roboto</SelectItem>
                                        <SelectItem value="Open Sans">Open Sans</SelectItem>
                                        <SelectItem value="Lato">Lato</SelectItem>
                                        <SelectItem value="Poppins">Poppins</SelectItem>
                                        <SelectItem value="Montserrat">Montserrat</SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="theme">Theme</Label>
                                <Select value={branding.theme} onValueChange={(value) => setBranding({ ...branding, theme: value as "light" | "dark" })}>
                                    <SelectTrigger>
                                        <SelectValue />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="light">Light</SelectItem>
                                        <SelectItem value="dark">Dark</SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>
                        </CardContent>
                    </Card>

                    {/* Footer */}
                    <Card>
                        <CardHeader>
                            <CardTitle className="flex items-center space-x-2">
                                <Layout className="h-5 w-5" />
                                <span>Footer</span>
                            </CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            <div className="space-y-2">
                                <Label htmlFor="footerText">Footer Text</Label>
                                <Input
                                    id="footerText"
                                    placeholder="© 2024 Your Institution. All rights reserved."
                                    value={branding.footerText}
                                    onChange={(e) => setBranding({ ...branding, footerText: e.target.value })}
                                />
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="designedBy">Designed By Text</Label>
                                <Input
                                    id="designedBy"
                                    placeholder="Designed and Developed by Your Team"
                                    value={branding.designedBy}
                                    onChange={(e) => setBranding({ ...branding, designedBy: e.target.value })}
                                />
                            </div>
                        </CardContent>
                    </Card>

                    {/* Custom Code */}
                    <Card>
                        <CardHeader>
                            <CardTitle>Custom Code</CardTitle>
                            <CardDescription>
                                Add custom CSS and HTML to further customize your portal
                            </CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            <div className="space-y-2">
                                <Label htmlFor="customCSS">Custom CSS</Label>
                                <Textarea
                                    id="customCSS"
                                    placeholder="/* Add your custom CSS here */"
                                    value={branding.customCSS}
                                    onChange={(e) => setBranding({ ...branding, customCSS: e.target.value })}
                                    rows={6}
                                />
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="customHTML">Custom HTML (Header)</Label>
                                <Textarea
                                    id="customHTML"
                                    placeholder="<!-- Add your custom HTML here -->"
                                    value={branding.customHTML}
                                    onChange={(e) => setBranding({ ...branding, customHTML: e.target.value })}
                                    rows={6}
                                />
                            </div>
                        </CardContent>
                    </Card>

                    {/* Import Settings */}
                    <Card>
                        <CardHeader>
                            <CardTitle>Import/Export</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <div className="space-y-4">
                                <div>
                                    <Label htmlFor="importFile">Import Settings</Label>
                                    <Input
                                        id="importFile"
                                        type="file"
                                        accept=".json"
                                        onChange={importSettings}
                                        className="mt-2"
                                    />
                                </div>
                                <Alert>
                                    <AlertDescription>
                                        Import/Export functionality allows you to backup and restore your branding settings.
                                    </AlertDescription>
                                </Alert>
                            </div>
                        </CardContent>
                    </Card>
                </div>

                {/* Preview Panel */}
                <div className="space-y-6">
                    <Card>
                        <CardHeader>
                            <CardTitle className="flex items-center justify-between">
                                <span className="flex items-center space-x-2">
                                    <Eye className="h-5 w-5" />
                                    <span>Preview</span>
                                </span>
                                <div className="flex space-x-2">
                                    <Button
                                        size="sm"
                                        variant={previewMode === "desktop" ? "default" : "outline"}
                                        onClick={() => setPreviewMode("desktop")}
                                    >
                                        <Monitor className="h-4 w-4" />
                                    </Button>
                                    <Button
                                        size="sm"
                                        variant={previewMode === "mobile" ? "default" : "outline"}
                                        onClick={() => setPreviewMode("mobile")}
                                    >
                                        <Smartphone className="h-4 w-4" />
                                    </Button>
                                </div>
                            </CardTitle>
                        </CardHeader>
                        <CardContent>
                            <div className={`border rounded-lg p-4 ${previewMode === "mobile" ? "max-w-sm mx-auto" : ""}`}>
                                {/* Header Preview */}
                                <div 
                                    className="bg-gray-100 dark:bg-gray-800 p-4 rounded-t-lg"
                                    style={{ 
                                        backgroundColor: branding.primaryColor + '20',
                                        fontFamily: branding.fontFamily 
                                    }}
                                >
                                    <div className="flex items-center justify-between">
                                        <div className="flex items-center space-x-3">
                                            {branding.logoUrl && (
                                                <img 
                                                    src={branding.logoUrl} 
                                                    alt="Logo" 
                                                    className="h-8 w-8 object-contain"
                                                />
                                            )}
                                            <h1 
                                                className="text-xl font-bold"
                                                style={{ color: branding.primaryColor }}
                                            >
                                                {branding.headerText}
                                            </h1>
                                        </div>
                                    </div>
                                </div>

                                {/* Content Preview */}
                                <div className="bg-white dark:bg-gray-900 p-4">
                                    <div className="space-y-4">
                                        <div 
                                            className="p-3 rounded-lg"
                                            style={{ 
                                                backgroundColor: branding.accentColor + '20',
                                                borderLeft: `4px solid ${branding.accentColor}`
                                            }}
                                        >
                                            <h3 className="font-semibold mb-2">Sample Content</h3>
                                            <p className="text-sm text-gray-600 dark:text-gray-400">
                                                This is how your content will look with the selected branding.
                                            </p>
                                        </div>
                                        
                                        <div className="space-y-2">
                                            <Button 
                                                size="sm"
                                                style={{ 
                                                    backgroundColor: branding.primaryColor,
                                                    borderColor: branding.primaryColor
                                                }}
                                            >
                                                Primary Button
                                            </Button>
                                            <Button 
                                                size="sm" 
                                                variant="outline"
                                                style={{ 
                                                    borderColor: branding.secondaryColor,
                                                    color: branding.secondaryColor
                                                }}
                                            >
                                                Secondary Button
                                            </Button>
                                        </div>
                                    </div>
                                </div>

                                {/* Footer Preview */}
                                <div 
                                    className="bg-gray-100 dark:bg-gray-800 p-4 rounded-b-lg text-center text-sm"
                                    style={{ 
                                        backgroundColor: branding.secondaryColor + '20',
                                        color: branding.secondaryColor
                                    }}
                                >
                                    <p>{branding.footerText}</p>
                                    <p className="mt-1 text-xs opacity-75">{branding.designedBy}</p>
                                </div>
                            </div>
                        </CardContent>
                    </Card>
                </div>
            </div>
        </div>
    );
}
