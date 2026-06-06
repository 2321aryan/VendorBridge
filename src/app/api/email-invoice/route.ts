import { NextResponse } from 'next/server';

export async function POST(request: Request) {
  try {
    const { email, invoiceNumber, poNumber, vendorName, total } = await request.json();

    if (!email) {
      return NextResponse.json({ error: 'Recipient email is required.' }, { status: 400 });
    }

    const resendApiKey = process.env.RESEND_API_KEY || '';

    if (!resendApiKey) {
      console.warn('RESEND_API_KEY is not defined. Email dispatch simulated.');
      return NextResponse.json({
        success: true,
        message: `[MOCK SUCCESS] Invoice ${invoiceNumber} details sent to ${email}.`,
        details: { email, invoiceNumber, poNumber, vendorName, total }
      });
    }

    // Direct HTTP call to Resend API
    const response = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${resendApiKey}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        from: 'VendorBridge <onboarding@resend.dev>', // Resend sandbox default from
        to: email,
        subject: `[VendorBridge] Invoice Received - ${invoiceNumber}`,
        html: `
          <div style="font-family: Arial, sans-serif; max-width: 600px; padding: 20px; color: #1e293b;">
            <h2 style="color: #4f46e5; border-bottom: 2px solid #e2e8f0; padding-bottom: 10px;">VendorBridge Invoice</h2>
            <p>Hello,</p>
            <p>You have received a new accounts payable invoice reference from <strong>${vendorName}</strong>.</p>
            
            <div style="background-color: #f8fafc; padding: 15px; border-radius: 8px; border: 1px solid #e2e8f0; margin: 20px 0;">
              <table style="width: 100%; font-size: 14px;">
                <tr>
                  <td><strong>Invoice Number:</strong></td>
                  <td>${invoiceNumber}</td>
                </tr>
                <tr>
                  <td><strong>PO Reference:</strong></td>
                  <td>${poNumber}</td>
                </tr>
                <tr>
                  <td><strong>Total Amount:</strong></td>
                  <td style="color: #10b981; font-weight: bold;">INR ${total.toLocaleString('en-IN')}</td>
                </tr>
              </table>
            </div>
            
            <p>Payment terms are Net 30. Please log into the VendorBridge portal to download the detailed PDF sheet or to authorize payments.</p>
            <p style="color: #64748b; font-size: 11px; margin-top: 40px; border-top: 1px solid #e2e8f0; padding-top: 10px;">
              This is an automated message dispatched from VendorBridge ERP system.
            </p>
          </div>
        `
      })
    });

    const resData = await response.json();

    if (response.ok) {
      return NextResponse.json({ success: true, data: resData });
    } else {
      console.error('Resend API error response:', resData);
      return NextResponse.json({ error: resData.message || 'Resend failed to send email.' }, { status: 500 });
    }

  } catch (err: unknown) {
    const msg = err && typeof err === 'object' && 'message' in err ? String(err.message) : 'Internal Server Error';
    console.error('Email API failure:', err);
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}
