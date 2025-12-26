import { useState, useEffect } from "react";
import { useNavigate, Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { toast } from "sonner";
import { GraduationCap, Shield } from "lucide-react";
import { z } from "zod";
import { setMockUser, getMockUser } from "@/lib/mockData";
import { EmailConfirmation } from "@/components/auth/EmailConfirmation";

const signUpSchema = z.object({
  fullName: z.string().min(2, "Name must be at least 2 characters"),
  email: z.string().email("Invalid email address"),
  password: z.string().min(6, "Password must be at least 6 characters"),
  confirmPassword: z.string(),
}).refine((data) => data.password === data.confirmPassword, {
  message: "Passwords don't match",
  path: ["confirmPassword"],
});

const signInSchema = z.object({
  email: z.string().email("Invalid email address"),
  password: z.string().min(1, "Password is required"),
});

type AuthStep = "form" | "verify";

const Auth = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [authStep, setAuthStep] = useState<AuthStep>("form");
  const [pendingUser, setPendingUser] = useState<{
    fullName: string;
    email: string;
  } | null>(null);

  // Redirect to dashboard if already logged in
  useEffect(() => {
    const user = getMockUser();
    if (user) {
      navigate("/dashboard");
    }
  }, [navigate]);

  // Sign Up state
  const [signUpData, setSignUpData] = useState({
    fullName: "",
    email: "",
    password: "",
    confirmPassword: "",
  });

  // Sign In state
  const [signInData, setSignInData] = useState({
    email: "",
    password: "",
  });

  const handleSignUp = async (e: React.FormEvent) => {
    e.preventDefault();

    try {
      const validated = signUpSchema.parse(signUpData);
      setLoading(true);

      // Simulate network delay
      await new Promise(resolve => setTimeout(resolve, 500));

      // Store pending user data and show verification step
      setPendingUser({
        fullName: validated.fullName,
        email: validated.email,
      });
      setAuthStep("verify");
      toast.success("Verification code sent to your email!");
    } catch (error) {
      if (error instanceof z.ZodError) {
        toast.error(error.errors[0].message);
      } else if (error instanceof Error) {
        toast.error(error.message);
      }
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyEmail = async (code: string) => {
    // Simulate verification (accept any 6-digit code in demo mode)
    await new Promise(resolve => setTimeout(resolve, 800));

    if (!pendingUser) {
      throw new Error("No pending user data");
    }

    // In demo mode, accept code "123456" or any code
    // In production, this would verify with the backend

    // Store mock user in localStorage
    setMockUser({
      id: 'user-' + Date.now(),
      email: pendingUser.email,
      fullName: pendingUser.fullName,
    });

    toast.success("Email verified! Welcome to AI Thesis Writer!");
    navigate("/dashboard");
  };

  const handleResendCode = async () => {
    // Simulate resending code
    await new Promise(resolve => setTimeout(resolve, 500));
  };

  const handleBackToSignUp = () => {
    setAuthStep("form");
    setPendingUser(null);
  };

  const handleSignIn = async (e: React.FormEvent) => {
    e.preventDefault();

    try {
      const validated = signInSchema.parse(signInData);
      setLoading(true);

      // Simulate network delay
      await new Promise(resolve => setTimeout(resolve, 500));

      // Store mock user in localStorage
      setMockUser({
        id: 'user-' + Date.now(),
        email: validated.email,
        fullName: 'Demo User',
      });

      toast.success("Welcome back!");
      navigate("/dashboard");
    } catch (error) {
      if (error instanceof z.ZodError) {
        toast.error(error.errors[0].message);
      } else if (error instanceof Error) {
        toast.error(error.message);
      }
    } finally {
      setLoading(false);
    }
  };

  // Show email verification step
  if (authStep === "verify" && pendingUser) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background p-4">
        <EmailConfirmation
          email={pendingUser.email}
          onVerify={handleVerifyEmail}
          onBack={handleBackToSignUp}
          onResend={handleResendCode}
        />
      </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-background p-4">
      <Card className="w-full max-w-md shadow-lg">
        <CardHeader className="text-center space-y-2">
          <div className="flex justify-center mb-2">
            <div className="p-3 bg-primary rounded-2xl">
              <GraduationCap className="h-8 w-8 text-primary-foreground" />
            </div>
          </div>
          <CardTitle className="text-2xl font-bold">AI Thesis Writer</CardTitle>
          <CardDescription>Professional academic writing assistant</CardDescription>
        </CardHeader>
        <CardContent>
          <Tabs defaultValue="signin" className="w-full">
            <TabsList className="grid w-full grid-cols-2">
              <TabsTrigger value="signin">Sign In</TabsTrigger>
              <TabsTrigger value="signup">Sign Up</TabsTrigger>
            </TabsList>

            <TabsContent value="signin">
              <form onSubmit={handleSignIn} className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="signin-email">Email</Label>
                  <Input
                    id="signin-email"
                    type="email"
                    placeholder="your.email@university.edu"
                    value={signInData.email}
                    onChange={(e) => setSignInData({ ...signInData, email: e.target.value })}
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="signin-password">Password</Label>
                  <Input
                    id="signin-password"
                    type="password"
                    value={signInData.password}
                    onChange={(e) => setSignInData({ ...signInData, password: e.target.value })}
                    required
                  />
                </div>
                <Button type="submit" className="w-full" disabled={loading}>
                  {loading ? "Signing in..." : "Sign In"}
                </Button>
              </form>
            </TabsContent>

            <TabsContent value="signup">
              <form onSubmit={handleSignUp} className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="fullname">Full Name</Label>
                  <Input
                    id="fullname"
                    type="text"
                    placeholder="John Doe"
                    value={signUpData.fullName}
                    onChange={(e) => setSignUpData({ ...signUpData, fullName: e.target.value })}
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="signup-email">Email</Label>
                  <Input
                    id="signup-email"
                    type="email"
                    placeholder="your.email@university.edu"
                    value={signUpData.email}
                    onChange={(e) => setSignUpData({ ...signUpData, email: e.target.value })}
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="signup-password">Password</Label>
                  <Input
                    id="signup-password"
                    type="password"
                    value={signUpData.password}
                    onChange={(e) => setSignUpData({ ...signUpData, password: e.target.value })}
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="confirm-password">Confirm Password</Label>
                  <Input
                    id="confirm-password"
                    type="password"
                    value={signUpData.confirmPassword}
                    onChange={(e) => setSignUpData({ ...signUpData, confirmPassword: e.target.value })}
                    required
                  />
                </div>
                <Button type="submit" className="w-full" disabled={loading}>
                  {loading ? "Creating account..." : "Create Account"}
                </Button>
              </form>
            </TabsContent>
          </Tabs>

          <div className="mt-4 pt-4 border-t space-y-3">
            <Button
              variant="ghost"
              className="w-full text-muted-foreground"
              onClick={() => {
                setMockUser({
                  id: 'demo-user-' + Date.now(),
                  email: 'demo@example.com',
                  fullName: 'Demo User',
                });
                toast.success("Continuing as demo user");
                navigate("/dashboard");
              }}
            >
              Continue as Demo User
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default Auth;
