// src/pages/WorkerRegistration.tsx
import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useAuth } from "@/contexts/AuthContext";
import { useToast } from "@/hooks/use-toast";
import { useNavigate } from "react-router-dom";
import { ArrowLeft, Loader2 } from "lucide-react";

export default function WorkerRegistration() {
  const { user } = useAuth();
  const { toast } = useToast();
  const navigate = useNavigate();
  
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formData, setFormData] = useState({
    category: "",
    years_of_experience: "",
    hourly_rate: "",
    description: "",
    contact_phone: "",
    city: "",
    state: "",
    country: ""
  });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;

    setIsSubmitting(true);
    try {
      const response = await fetch("https://one2fingers-backend.onrender.com/api/workers/upgrade", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...formData,
          years_of_experience: parseInt(formData.years_of_experience) || 0,
          hourly_rate: parseFloat(formData.hourly_rate) || 0,
        }),
      });

      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Failed to upgrade account");

      toast({
        title: "Success! 🎉",
        description: "You are now a registered worker. Welcome aboard!",
      });

      // Give them a moment to read the toast before redirecting
      setTimeout(() => {
        window.location.href = "/worker-dashboard"; // Force reload to update user context if needed
      }, 1500);

    } catch (error: any) {
      toast({
        variant: "destructive",
        title: "Upgrade Error",
        description: error.message,
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  if (!user) {
    return (
      <div className="container mx-auto py-8 text-center">
        <p>Please log in to become a worker.</p>
        <Button onClick={() => navigate("/login")} className="mt-4">Go to Login</Button>
      </div>
    );
  }

  return (
    <div className="container mx-auto py-8 px-4">
      <Button variant="ghost" onClick={() => navigate(-1)} className="mb-4">
        <ArrowLeft className="mr-2 h-4 w-4" /> Back
      </Button>
      
      <Card className="max-w-lg mx-auto">
        <CardHeader>
          <CardTitle className="text-2xl">Become a Service Provider</CardTitle>
          <CardDescription>
            Upgrade your client account to start offering services.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            
            {/* Read-Only Identity Section */}
            <div className="bg-muted p-3 rounded-md space-y-1 mb-4">
              <p className="text-sm text-muted-foreground">Registering as:</p>
              <p className="font-semibold text-foreground">{user.name}</p>
              <p className="text-sm text-muted-foreground">{user.email}</p>
            </div>

            {/* Worker-Specific Fields */}
            <div className="space-y-2">
              <Label htmlFor="category">Service Category *</Label>
              <Input 
                id="category" name="category" required 
                placeholder="e.g., Plumber, Electrician, Cleaner" 
                value={formData.category} onChange={handleChange}
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="years_of_experience">Years of Experience</Label>
                <Input 
                  id="years_of_experience" name="years_of_experience" type="number" min="0"
                  value={formData.years_of_experience} onChange={handleChange}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="hourly_rate">Hourly Rate ($)</Label>
                <Input 
                  id="hourly_rate" name="hourly_rate" type="number" step="0.01" min="0"
                  value={formData.hourly_rate} onChange={handleChange}
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="description">Bio / Description</Label>
              <Textarea 
                id="description" name="description" rows={3}
                placeholder="Tell clients about your skills and services..."
                value={formData.description} onChange={handleChange}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="contact_phone">Contact Phone (Optional)</Label>
              <Input 
                id="contact_phone" name="contact_phone" type="tel"
                value={formData.contact_phone} onChange={handleChange}
              />
            </div>

            <div className="grid grid-cols-3 gap-2">
              <div className="space-y-2">
                <Label htmlFor="city">City</Label>
                <Input id="city" name="city" value={formData.city} onChange={handleChange} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="state">State</Label>
                <Input id="state" name="state" value={formData.state} onChange={handleChange} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="country">Country</Label>
                <Input id="country" name="country" value={formData.country} onChange={handleChange} />
              </div>
            </div>

            <Button type="submit" className="w-full mt-6" disabled={isSubmitting}>
              {isSubmitting ? (
                <><Loader2 className="mr-2 h-4 w-4 animate-spin" /> Upgrading Account...</>
              ) : (
                "Create Worker Profile"
              )}
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}