import https from 'https';
// @ts-ignore
import PaytmChecksum from './PaytmChecksum';

const MID = process.env.PAYTM_MID!;
const MKEY = process.env.PAYTM_MERCHANT_KEY!;
const WEBSITE = process.env.PAYTM_WEBSITE!;
const ENV = process.env.PAYTM_ENV || 'staging';
const CALLBACK_URL = process.env.PAYTM_CALLBACK_URL!;

const HOSTNAME = ENV === 'production' ? 'secure.paytmpayments.com' : 'securestage.paytmpayments.com';

export async function initiatePaytmTransaction(params: {
  orderId: string;
  amount: string;
  custId: string;
  email?: string;
  mobile?: string;
}) {
  const paytmParams: any = {};

  paytmParams.body = {
    requestType: "Payment",
    mid: MID,
    websiteName: WEBSITE,
    orderId: params.orderId,
    callbackUrl: CALLBACK_URL,
    txnAmount: {
      value: params.amount,
      currency: "INR",
    },
    userInfo: {
      custId: params.custId,
      email: params.email,
      mobile: params.mobile,
    },
  };

  try {
    const checksum = await PaytmChecksum.generateSignature(JSON.stringify(paytmParams.body), MKEY);
    paytmParams.head = {
      signature: checksum,
    };

    const post_data = JSON.stringify(paytmParams);

    const options = {
      hostname: HOSTNAME,
      port: 443,
      path: `/theia/api/v1/initiateTransaction?mid=${MID}&orderId=${params.orderId}`,
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Content-Length': post_data.length,
      },
    };

    return new Promise((resolve, reject) => {
      let response = "";
      const post_req = https.request(options, (post_res: any) => {
        post_res.on('data', (chunk: any) => {
          response += chunk;
        });

        post_res.on('end', () => {
          try {
            const result = JSON.parse(response);
            resolve(result);
          } catch (e) {
            reject(new Error("Invalid response from Paytm"));
          }
        });
      });

      post_req.on('error', (e: any) => {
        reject(e);
      });

      post_req.write(post_data);
      post_req.end();
    });
  } catch (error) {
    console.error("Paytm Initiation Error:", error);
    throw error;
  }
}

export async function verifyPaytmTransaction(orderId: string) {
  const paytmParams: any = {};

  paytmParams.body = {
    mid: MID,
    orderId: orderId,
  };

  try {
    const checksum = await PaytmChecksum.generateSignature(JSON.stringify(paytmParams.body), MKEY);
    paytmParams.head = {
      signature: checksum,
    };

    const post_data = JSON.stringify(paytmParams);

    const options = {
      hostname: HOSTNAME,
      port: 443,
      path: '/v3/order/status',
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Content-Length': post_data.length,
      },
    };

    return new Promise((resolve, reject) => {
      let response = "";
      const post_req = https.request(options, (post_res: any) => {
        post_res.on('data', (chunk: any) => {
          response += chunk;
        });

        post_res.on('end', () => {
          try {
            const result = JSON.parse(response);
            resolve(result);
          } catch (e) {
            reject(new Error("Invalid response from Paytm"));
          }
        });
      });

      post_req.on('error', (e: any) => {
        reject(e);
      });

      post_req.write(post_data);
      post_req.end();
    });
  } catch (error) {
    console.error("Paytm Verification Error:", error);
    throw error;
  }
}
