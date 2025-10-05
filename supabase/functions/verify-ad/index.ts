/*
  Edge function to verify ad completion and prevent fraud
*/

interface AdVerificationRequest {
  userId: string;
  adId: string;
  timestamp: string;
}

interface AdVerificationResponse {
  verified: boolean;
  reason?: string;
}

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, PUT, DELETE, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, Authorization",
};

Deno.serve(async (req: Request): Promise<Response> => {
  // Handle CORS preflight requests
  if (req.method === "OPTIONS") {
    return new Response(null, {
      status: 200,
      headers: corsHeaders,
    });
  }

  try {
    const { userId, adId, timestamp }: AdVerificationRequest = await req.json();

    // Validate required fields
    if (!userId || !adId || !timestamp) {
      return new Response(
        JSON.stringify({ 
          verified: false, 
          reason: "Missing required fields" 
        }),
        {
          status: 400,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        }
      );
    }

    // Basic fraud prevention checks
    const now = new Date();
    const adTime = new Date(timestamp);
    const timeDiff = now.getTime() - adTime.getTime();

    // Check if timestamp is too old or in the future
    if (timeDiff > 300000 || timeDiff < 0) { // 5 minutes max
      return new Response(
        JSON.stringify({ 
          verified: false, 
          reason: "Invalid timestamp" 
        }),
        {
          status: 400,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        }
      );
    }

    // Simulate additional verification logic
    // In a real implementation, you would:
    // 1. Verify with AdMob/ad provider
    // 2. Check for duplicate ad IDs
    // 3. Validate user session
    // 4. Check rate limiting
    
    const isValid = Math.random() > 0.1; // 90% success rate for demo

    const response: AdVerificationResponse = {
      verified: isValid,
      reason: isValid ? undefined : "Ad verification failed"
    };

    return new Response(
      JSON.stringify(response),
      {
        status: 200,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      }
    );

  } catch (error) {
    console.error("Ad verification error:", error);
    
    return new Response(
      JSON.stringify({ 
        verified: false, 
        reason: "Server error" 
      }),
      {
        status: 500,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      }
    );
  }
});