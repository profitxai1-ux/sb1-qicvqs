/*
  Edge function to send voucher codes via SMS
*/

interface SMSRequest {
  phoneNumber: string;
  voucherCode: string;
  amount: number;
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
    const { phoneNumber, voucherCode, amount }: SMSRequest = await req.json();

    // Validate required fields
    if (!phoneNumber || !voucherCode || !amount) {
      return new Response(
        JSON.stringify({ 
          success: false, 
          error: "Missing required fields" 
        }),
        {
          status: 400,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        }
      );
    }

    // Create SMS message
    const message = `Your withdrawal voucher code: ${voucherCode} for ₹${amount}. Keep this code safe for redemption.`;

    // In a real implementation, integrate with SMS provider like:
    // - Twilio
    // - AWS SNS
    // - TextLocal
    // - MSG91
    
    // For now, we'll simulate SMS sending
    console.log(`SMS would be sent to ${phoneNumber}: ${message}`);

    // Simulate API call delay
    await new Promise(resolve => setTimeout(resolve, 1000));

    // Simulate 95% success rate
    const success = Math.random() > 0.05;

    if (success) {
      return new Response(
        JSON.stringify({ 
          success: true, 
          message: "SMS sent successfully" 
        }),
        {
          status: 200,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        }
      );
    } else {
      return new Response(
        JSON.stringify({ 
          success: false, 
          error: "SMS delivery failed" 
        }),
        {
          status: 500,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        }
      );
    }

  } catch (error) {
    console.error("SMS sending error:", error);
    
    return new Response(
      JSON.stringify({ 
        success: false, 
        error: "Server error" 
      }),
      {
        status: 500,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      }
    );
  }
});