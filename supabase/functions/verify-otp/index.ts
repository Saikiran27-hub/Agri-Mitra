import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.39.3";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

// Shared OTP store (in production, use Redis or database for persistence across function invocations)
const otpStore = new Map<string, { otp: string; expiresAt: number; attempts: number; verified?: boolean }>();

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { phone, otp, action, newPassword } = await req.json();

    if (!phone || !otp) {
      return new Response(
        JSON.stringify({ error: "Phone number and OTP are required" }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    // Validate OTP format
    if (!/^\d{6}$/.test(otp)) {
      return new Response(
        JSON.stringify({ error: "OTP must be a 6-digit number" }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    // Get stored OTP
    const stored = otpStore.get(phone);

    if (!stored) {
      return new Response(
        JSON.stringify({ error: "No OTP found. Please request a new one." }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    // Check if OTP is expired
    if (Date.now() > stored.expiresAt) {
      otpStore.delete(phone);
      return new Response(
        JSON.stringify({ error: "OTP has expired. Please request a new one." }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    // Check attempts (max 5)
    if (stored.attempts >= 5) {
      otpStore.delete(phone);
      return new Response(
        JSON.stringify({ error: "Too many failed attempts. Please request a new OTP." }),
        { status: 429, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    // Verify OTP
    if (stored.otp !== otp) {
      stored.attempts += 1;
      otpStore.set(phone, stored);
      return new Response(
        JSON.stringify({ 
          error: "Incorrect OTP. Please try again.",
          attemptsRemaining: 5 - stored.attempts
        }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    // OTP is correct
    if (action === "reset_password" && newPassword) {
      // Reset password
      if (newPassword.length < 6) {
        return new Response(
          JSON.stringify({ error: "Password must be at least 6 characters" }),
          { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }

      const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
      const supabaseServiceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
      const supabase = createClient(supabaseUrl, supabaseServiceKey);

      // Extract digits from phone for flexible matching
      const phoneDigits = phone.replace(/\D/g, "");
      const last10Digits = phoneDigits.slice(-10);
      
      // Try multiple phone formats
      const phoneFormats = [
        phone,                          // +917671948462
        `0${last10Digits}`,             // 07671948462
        last10Digits,                   // 7671948462
        `+91${last10Digits}`,           // +917671948462
      ];

      // Find user by phone (try multiple formats)
      const { data: profiles, error: profileError } = await supabase
        .from("profiles")
        .select("id")
        .or(phoneFormats.map(p => `phone.eq.${p}`).join(","))
        .limit(1);

      const profile = profiles?.[0];

      if (profileError || !profile) {
        return new Response(
          JSON.stringify({ error: "User not found" }),
          { status: 404, headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }

      // Update user password using admin API
      const { error: updateError } = await supabase.auth.admin.updateUserById(
        profile.id,
        { password: newPassword }
      );

      if (updateError) {
        console.error("Error updating password:", updateError);
        return new Response(
          JSON.stringify({ error: "Failed to update password. Please try again." }),
          { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }

      // Clear OTP after successful password reset
      otpStore.delete(phone);

      return new Response(
        JSON.stringify({ 
          success: true, 
          message: "Password reset successfully" 
        }),
        { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    // Just verify OTP (mark as verified)
    stored.verified = true;
    otpStore.set(phone, stored);

    return new Response(
      JSON.stringify({ 
        success: true, 
        message: "OTP verified successfully",
        verified: true
      }),
      { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );

  } catch (error) {
    console.error("Error in verify-otp:", error);
    return new Response(
      JSON.stringify({ error: error instanceof Error ? error.message : "Unknown error" }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});
