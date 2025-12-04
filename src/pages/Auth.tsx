import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";
import { useLanguage } from "@/contexts/LanguageContext";
import { Sprout, Lock, User, Phone, ArrowLeft } from "lucide-react";
import { InputOTP, InputOTPGroup, InputOTPSlot } from "@/components/ui/input-otp";

type AuthView = "login" | "signup" | "otp" | "forgot-password" | "reset-password";

const Auth = () => {
  const { t } = useLanguage();
  const [view, setView] = useState<AuthView>("login");
  const [loading, setLoading] = useState(false);
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [fullName, setFullName] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [otp, setOtp] = useState("");
  const [otpSent, setOtpSent] = useState(false);
  const navigate = useNavigate();
  const { toast } = useToast();

  // Check if user is already logged in
  useEffect(() => {
    const checkSession = async () => {
      const { data: { session } } = await supabase.auth.getSession();
      if (session) {
        navigate("/dashboard");
      }
    };
    checkSession();
  }, [navigate]);

  const formatPhoneNumber = (phoneNum: string) => {
    // Remove all non-digits
    const cleaned = phoneNum.replace(/\D/g, '');
    // Add country code if not present
    if (!cleaned.startsWith('91') && cleaned.length === 10) {
      return `+91${cleaned}`;
    }
    if (cleaned.startsWith('91') && cleaned.length === 12) {
      return `+${cleaned}`;
    }
    return `+${cleaned}`;
  };

  const validatePhone = (phoneNum: string) => {
    const cleaned = phoneNum.replace(/\D/g, '');
    return cleaned.length >= 10;
  };

  const handleSendOTP = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validatePhone(phone)) {
      toast({
        title: t("error"),
        description: t("invalidPhone") || "Please enter a valid phone number",
        variant: "destructive",
      });
      return;
    }

    setLoading(true);
    const formattedPhone = formatPhoneNumber(phone);

    try {
      const { error } = await supabase.auth.signInWithOtp({
        phone: formattedPhone,
      });

      if (error) throw error;

      setOtpSent(true);
      setView("otp");
      toast({
        title: t("otpSent") || "OTP Sent",
        description: t("checkPhone") || "Please check your phone for the OTP",
      });
    } catch (error: any) {
      toast({
        title: t("error"),
        description: error.message,
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyOTP = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (otp.length !== 6) {
      toast({
        title: t("error"),
        description: t("enterValidOtp") || "Please enter a valid 6-digit OTP",
        variant: "destructive",
      });
      return;
    }

    setLoading(true);
    const formattedPhone = formatPhoneNumber(phone);

    try {
      const { data, error } = await supabase.auth.verifyOtp({
        phone: formattedPhone,
        token: otp,
        type: 'sms',
      });

      if (error) throw error;

      // Check if this is a new user (no profile exists)
      if (data.user) {
        const { data: profile } = await supabase
          .from('profiles')
          .select('full_name')
          .eq('id', data.user.id)
          .maybeSingle();

        // If profile exists and has name, go to dashboard
        if (profile?.full_name && profile.full_name !== 'New User') {
          toast({
            title: t("welcomeBack"),
            description: t("loginSuccessful"),
          });
          navigate("/dashboard");
        } else {
          // New user, need to complete profile
          setView("signup");
        }
      }
    } catch (error: any) {
      toast({
        title: t("error"),
        description: error.message,
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const handleCompleteSignup = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!fullName.trim()) {
      toast({
        title: t("error"),
        description: t("nameRequired") || "Please enter your name",
        variant: "destructive",
      });
      return;
    }

    if (password.length < 6) {
      toast({
        title: t("error"),
        description: t("passwordTooShort"),
        variant: "destructive",
      });
      return;
    }

    if (password !== confirmPassword) {
      toast({
        title: t("error"),
        description: t("passwordsDontMatch"),
        variant: "destructive",
      });
      return;
    }

    setLoading(true);

    try {
      const { data: { user } } = await supabase.auth.getUser();
      
      if (user) {
        // Update profile
        const { error: profileError } = await supabase
          .from('profiles')
          .upsert({
            id: user.id,
            full_name: fullName,
            phone: phone,
          });

        if (profileError) throw profileError;

        // Update user metadata
        await supabase.auth.updateUser({
          data: { full_name: fullName },
          password: password,
        });

        toast({
          title: t("accountCreated"),
          description: t("welcomeToAgriMitra"),
        });
        navigate("/dashboard");
      }
    } catch (error: any) {
      toast({
        title: t("error"),
        description: error.message,
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const handleForgotPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validatePhone(phone)) {
      toast({
        title: t("error"),
        description: t("invalidPhone") || "Please enter a valid phone number",
        variant: "destructive",
      });
      return;
    }

    setLoading(true);
    const formattedPhone = formatPhoneNumber(phone);

    try {
      const { error } = await supabase.auth.signInWithOtp({
        phone: formattedPhone,
      });

      if (error) throw error;

      setOtpSent(true);
      setView("reset-password");
      toast({
        title: t("otpSent") || "OTP Sent",
        description: t("checkPhoneForReset") || "Enter the OTP to reset your password",
      });
    } catch (error: any) {
      toast({
        title: t("error"),
        description: error.message,
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const handleResetPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (otp.length !== 6) {
      toast({
        title: t("error"),
        description: t("enterValidOtp") || "Please enter a valid 6-digit OTP",
        variant: "destructive",
      });
      return;
    }

    if (password.length < 6) {
      toast({
        title: t("error"),
        description: t("passwordTooShort"),
        variant: "destructive",
      });
      return;
    }

    if (password !== confirmPassword) {
      toast({
        title: t("error"),
        description: t("passwordsDontMatch"),
        variant: "destructive",
      });
      return;
    }

    setLoading(true);
    const formattedPhone = formatPhoneNumber(phone);

    try {
      const { error: verifyError } = await supabase.auth.verifyOtp({
        phone: formattedPhone,
        token: otp,
        type: 'sms',
      });

      if (verifyError) throw verifyError;

      const { error: updateError } = await supabase.auth.updateUser({
        password: password,
      });

      if (updateError) throw updateError;

      toast({
        title: t("passwordReset") || "Password Reset",
        description: t("passwordResetSuccess") || "Your password has been reset successfully",
      });
      navigate("/dashboard");
    } catch (error: any) {
      toast({
        title: t("error"),
        description: error.message,
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const renderLoginView = () => (
    <form onSubmit={handleSendOTP} className="space-y-4">
      <div className="space-y-2">
        <Label htmlFor="phone">{t("phoneNumber")}</Label>
        <div className="relative">
          <Phone className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
          <Input
            id="phone"
            type="tel"
            placeholder={t("enterPhone") || "Enter 10-digit mobile number"}
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            className="pl-10"
            required
          />
        </div>
        <p className="text-xs text-muted-foreground">
          {t("phoneHint") || "Enter your 10-digit mobile number"}
        </p>
      </div>
      <Button 
        type="submit" 
        className="w-full bg-gradient-to-r from-primary to-primary/90 hover:opacity-90 transition-opacity" 
        disabled={loading}
      >
        {loading ? t("loading") : (t("sendOtp") || "Send OTP")}
      </Button>
      <button
        type="button"
        onClick={() => {
          setView("forgot-password");
          setOtpSent(false);
          setOtp("");
        }}
        className="w-full text-sm text-primary hover:underline font-medium"
      >
        {t("forgotPassword") || "Forgot Password?"}
      </button>
    </form>
  );

  const renderOTPView = () => (
    <form onSubmit={handleVerifyOTP} className="space-y-4">
      <button
        type="button"
        onClick={() => {
          setView("login");
          setOtpSent(false);
          setOtp("");
        }}
        className="flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition-colors"
      >
        <ArrowLeft className="w-4 h-4" />
        {t("back") || "Back"}
      </button>
      
      <div className="space-y-2">
        <Label>{t("enterOtp") || "Enter OTP"}</Label>
        <p className="text-sm text-muted-foreground">
          {t("otpSentTo") || "OTP sent to"} {formatPhoneNumber(phone)}
        </p>
        <div className="flex justify-center py-4">
          <InputOTP
            maxLength={6}
            value={otp}
            onChange={(value) => setOtp(value)}
          >
            <InputOTPGroup>
              <InputOTPSlot index={0} />
              <InputOTPSlot index={1} />
              <InputOTPSlot index={2} />
              <InputOTPSlot index={3} />
              <InputOTPSlot index={4} />
              <InputOTPSlot index={5} />
            </InputOTPGroup>
          </InputOTP>
        </div>
      </div>
      <Button 
        type="submit" 
        className="w-full bg-gradient-to-r from-primary to-primary/90 hover:opacity-90 transition-opacity" 
        disabled={loading || otp.length !== 6}
      >
        {loading ? t("loading") : (t("verifyOtp") || "Verify OTP")}
      </Button>
      <button
        type="button"
        onClick={handleSendOTP}
        className="w-full text-sm text-primary hover:underline font-medium"
        disabled={loading}
      >
        {t("resendOtp") || "Resend OTP"}
      </button>
    </form>
  );

  const renderSignupView = () => (
    <form onSubmit={handleCompleteSignup} className="space-y-4">
      <div className="text-center mb-4">
        <p className="text-sm text-muted-foreground">
          {t("completeProfile") || "Complete your profile to continue"}
        </p>
      </div>
      
      <div className="space-y-2">
        <Label htmlFor="fullName">{t("fullName")}</Label>
        <div className="relative">
          <User className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
          <Input
            id="fullName"
            type="text"
            placeholder={t("enterFullName")}
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            className="pl-10"
            required
          />
        </div>
      </div>
      
      <div className="space-y-2">
        <Label htmlFor="password">{t("createPassword") || "Create Password"}</Label>
        <div className="relative">
          <Lock className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
          <Input
            id="password"
            type="password"
            placeholder={t("enterPassword")}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="pl-10"
            required
          />
        </div>
      </div>
      
      <div className="space-y-2">
        <Label htmlFor="confirmPassword">{t("confirmPassword")}</Label>
        <div className="relative">
          <Lock className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
          <Input
            id="confirmPassword"
            type="password"
            placeholder={t("confirmPassword")}
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            className="pl-10"
            required
          />
        </div>
      </div>
      
      <Button 
        type="submit" 
        className="w-full bg-gradient-to-r from-primary to-primary/90 hover:opacity-90 transition-opacity" 
        disabled={loading}
      >
        {loading ? t("loading") : t("signUpButton")}
      </Button>
    </form>
  );

  const renderForgotPasswordView = () => (
    <form onSubmit={handleForgotPassword} className="space-y-4">
      <button
        type="button"
        onClick={() => {
          setView("login");
          setOtpSent(false);
          setOtp("");
        }}
        className="flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition-colors"
      >
        <ArrowLeft className="w-4 h-4" />
        {t("back") || "Back"}
      </button>
      
      <div className="text-center mb-4">
        <p className="text-sm text-muted-foreground">
          {t("forgotPasswordDesc") || "Enter your phone number to reset password"}
        </p>
      </div>
      
      <div className="space-y-2">
        <Label htmlFor="phone">{t("phoneNumber")}</Label>
        <div className="relative">
          <Phone className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
          <Input
            id="phone"
            type="tel"
            placeholder={t("enterPhone") || "Enter 10-digit mobile number"}
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            className="pl-10"
            required
          />
        </div>
      </div>
      
      <Button 
        type="submit" 
        className="w-full bg-gradient-to-r from-primary to-primary/90 hover:opacity-90 transition-opacity" 
        disabled={loading}
      >
        {loading ? t("loading") : (t("sendOtp") || "Send OTP")}
      </Button>
    </form>
  );

  const renderResetPasswordView = () => (
    <form onSubmit={handleResetPassword} className="space-y-4">
      <button
        type="button"
        onClick={() => {
          setView("forgot-password");
          setOtpSent(false);
          setOtp("");
        }}
        className="flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition-colors"
      >
        <ArrowLeft className="w-4 h-4" />
        {t("back") || "Back"}
      </button>
      
      <div className="space-y-2">
        <Label>{t("enterOtp") || "Enter OTP"}</Label>
        <p className="text-sm text-muted-foreground">
          {t("otpSentTo") || "OTP sent to"} {formatPhoneNumber(phone)}
        </p>
        <div className="flex justify-center py-4">
          <InputOTP
            maxLength={6}
            value={otp}
            onChange={(value) => setOtp(value)}
          >
            <InputOTPGroup>
              <InputOTPSlot index={0} />
              <InputOTPSlot index={1} />
              <InputOTPSlot index={2} />
              <InputOTPSlot index={3} />
              <InputOTPSlot index={4} />
              <InputOTPSlot index={5} />
            </InputOTPGroup>
          </InputOTP>
        </div>
      </div>
      
      <div className="space-y-2">
        <Label htmlFor="newPassword">{t("newPassword") || "New Password"}</Label>
        <div className="relative">
          <Lock className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
          <Input
            id="newPassword"
            type="password"
            placeholder={t("enterNewPassword") || "Enter new password"}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="pl-10"
            required
          />
        </div>
      </div>
      
      <div className="space-y-2">
        <Label htmlFor="confirmNewPassword">{t("confirmPassword")}</Label>
        <div className="relative">
          <Lock className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
          <Input
            id="confirmNewPassword"
            type="password"
            placeholder={t("confirmPassword")}
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            className="pl-10"
            required
          />
        </div>
      </div>
      
      <Button 
        type="submit" 
        className="w-full bg-gradient-to-r from-primary to-primary/90 hover:opacity-90 transition-opacity" 
        disabled={loading || otp.length !== 6}
      >
        {loading ? t("loading") : (t("resetPassword") || "Reset Password")}
      </Button>
    </form>
  );

  const getViewContent = () => {
    switch (view) {
      case "login":
        return renderLoginView();
      case "otp":
        return renderOTPView();
      case "signup":
        return renderSignupView();
      case "forgot-password":
        return renderForgotPasswordView();
      case "reset-password":
        return renderResetPasswordView();
      default:
        return renderLoginView();
    }
  };

  const getViewTitle = () => {
    switch (view) {
      case "login":
        return t("loginWithPhone") || "Login with Phone";
      case "otp":
        return t("verifyOtp") || "Verify OTP";
      case "signup":
        return t("completeRegistration") || "Complete Registration";
      case "forgot-password":
        return t("forgotPassword") || "Forgot Password";
      case "reset-password":
        return t("resetPassword") || "Reset Password";
      default:
        return t("loginWithPhone") || "Login with Phone";
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-background via-muted/30 to-primary/5 p-4">
      <Card className="w-full max-w-md shadow-lg">
        <CardHeader className="space-y-3 text-center">
          <div className="mx-auto w-16 h-16 bg-gradient-to-br from-primary to-primary/80 rounded-2xl flex items-center justify-center shadow-md">
            <Sprout className="w-8 h-8 text-primary-foreground" />
          </div>
          <CardTitle className="text-3xl font-bold bg-gradient-to-r from-primary to-primary/80 bg-clip-text text-transparent">
            AgriMitra
          </CardTitle>
          <CardDescription className="text-base">
            {getViewTitle()}
          </CardDescription>
        </CardHeader>
        <CardContent>
          {getViewContent()}
        </CardContent>
      </Card>
    </div>
  );
};

export default Auth;
