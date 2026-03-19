type TwilioConfig = {
  accountSid: string;
  authToken: string;
  fromNumber: string;
};

function getTwilioConfig(): TwilioConfig | null {
  const accountSid = process.env.TWILIO_ACCOUNT_SID;
  const authToken = process.env.TWILIO_AUTH_TOKEN;
  const fromNumber = process.env.TWILIO_FROM_NUMBER;
  if (!accountSid || !authToken || !fromNumber) return null;
  return { accountSid, authToken, fromNumber };
}

export async function sendSms(params: { to: string; body: string }) {
  const config = getTwilioConfig();
  if (!config) return { sent: false as const, error: "twilio_not_configured" as const };

  const url = `https://api.twilio.com/2010-04-01/Accounts/${encodeURIComponent(config.accountSid)}/Messages.json`;
  const auth = Buffer.from(`${config.accountSid}:${config.authToken}`, "utf8").toString("base64");

  const res = await fetch(url, {
    method: "POST",
    headers: {
      authorization: `Basic ${auth}`,
      "content-type": "application/x-www-form-urlencoded"
    },
    body: new URLSearchParams({
      To: params.to,
      From: config.fromNumber,
      Body: params.body
    })
  });

  if (!res.ok) {
    const text = await res.text().catch(() => "");
    return { sent: false as const, error: "twilio_send_failed" as const, detail: text.slice(0, 500) };
  }

  return { sent: true as const };
}

