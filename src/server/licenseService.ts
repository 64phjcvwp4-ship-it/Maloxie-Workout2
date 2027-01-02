export interface AllowedMonthlyPlan {
  id: string;
  label: string;
  priceLabel: string;
}

/**
 * Monthly subscription products allowed for Maloxie Workout.
 * Standalone Maloxie Forge keys and any unrecognised/retired IDs are rejected.
 */
export const ALLOWED_MONTHLY_PLANS: readonly AllowedMonthlyPlan[] = [
  {
    id: 'iG7SUHezE_BVTTrkgdF65g==',
    label: 'Maloxie Workout',
    priceLabel: '$3.33/mo',
  },
  {
    id: 'Pf_gKi4l-4WOXY_g7O4lnQ==',
    label: 'All 5 Apps Monthly',
    priceLabel: '$13/mo',
  },
  {
    id: 'dZWTbmLNHnCwENImfaXOdA==',
    label: 'All-Access Monthly',
    priceLabel: '$20/mo',
  },
];

const GUMROAD_VERIFY_URL = 'https://api.gumroad.com/v2/licenses/verify';
const GUMROAD_TIMEOUT_MS = 10_000;

interface GumroadPurchase {
  refunded?: boolean;
  chargebacked?: boolean;
  subscription_failed_at?: string | null;
  subscription_ended_at?: string | null;
  subscription_cancelled_at?: string | null;
  email?: string | null;
}

interface GumroadVerifyResponse {
  success?: boolean;
  purchase?: GumroadPurchase;
  message?: string;
}

export type LicenseCheckResult =
  | {
      status: 200;
      body: {
        valid: true;
        planName: string;
        priceLabel: string;
        email: string | null;
        cancelledButActive: boolean;
      };
    }
  | {
      status: 400 | 403 | 503;
      body: {
        valid: false;
        reason: string;
      };
    };

async function callGumroadVerify(
  productId: string,
  licenseKey: string
): Promise<GumroadVerifyResponse> {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), GUMROAD_TIMEOUT_MS);

  try {
    const body = new URLSearchParams({
      product_id: productId,
      license_key: licenseKey,
      increment_uses_count: 'false',
    });

    const response = await fetch(GUMROAD_VERIFY_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
        Accept: 'application/json',
      },
      body: body.toString(),
      signal: controller.signal,
    });

    if (response.status >= 500) {
      throw new Error(`Gumroad server returned HTTP ${response.status}`);
    }

    return (await response.json()) as GumroadVerifyResponse;
  } finally {
    clearTimeout(timeoutId);
  }
}

function isPresentTimestamp(value: unknown): boolean {
  return value !== null && value !== undefined && String(value).trim() !== '';
}

export async function verifyGumroadLicense(
  rawLicenseKey: unknown
): Promise<LicenseCheckResult> {
  if (typeof rawLicenseKey !== 'string') {
    return {
      status: 400,
      body: {
        valid: false,
        reason: 'Please enter the license key from your Gumroad receipt email.',
      },
    };
  }

  const licenseKey = rawLicenseKey.trim();
  if (!licenseKey) {
    return {
      status: 400,
      body: {
        valid: false,
        reason: 'Please enter the license key from your Gumroad receipt email.',
      },
    };
  }

  if (licenseKey.length > 200) {
    return {
      status: 400,
      body: {
        valid: false,
        reason: 'That license key looks too long. Please copy it directly from your receipt.',
      },
    };
  }

  let matchedPlan: AllowedMonthlyPlan | null = null;
  let matchedData: GumroadVerifyResponse | null = null;

  for (const plan of ALLOWED_MONTHLY_PLANS) {
    try {
      const data = await callGumroadVerify(plan.id, licenseKey);
      if (data && data.success === true) {
        matchedPlan = plan;
        matchedData = data;
        break;
      }
    } catch {
      return {
        status: 503,
        body: {
          valid: false,
          reason:
            'Unable to reach Gumroad subscription verification right now. Please try again shortly.',
        },
      };
    }
  }

  if (!matchedPlan || !matchedData) {
    return {
      status: 403,
      body: {
        valid: false,
        reason:
          'No active Maloxie Workout monthly subscription found for this key. Standalone Forge and unrecognised keys are not accepted—please subscribe to a monthly plan.',
      },
    };
  }

  const purchase =
    matchedData.purchase && typeof matchedData.purchase === 'object'
      ? matchedData.purchase
      : {};

  if (purchase.refunded === true) {
    return {
      status: 403,
      body: {
        valid: false,
        reason: 'This subscription has been refunded. Please resubscribe to continue.',
      },
    };
  }

  if (purchase.chargebacked === true) {
    return {
      status: 403,
      body: {
        valid: false,
        reason: 'This subscription has a chargeback. Please resubscribe to continue.',
      },
    };
  }

  if (isPresentTimestamp(purchase.subscription_failed_at)) {
    return {
      status: 403,
      body: {
        valid: false,
        reason:
          'Your monthly subscription payment failed. Please update your billing on Gumroad or resubscribe.',
      },
    };
  }

  if (isPresentTimestamp(purchase.subscription_ended_at)) {
    return {
      status: 403,
      body: {
        valid: false,
        reason:
          'Your monthly subscription has ended. Please resubscribe to restore access to saved workouts.',
      },
    };
  }

  // If subscription_cancelled_at is set while subscription_ended_at is still null/empty,
  // allow access through the end of the current paid period.
  const cancelledButActive = isPresentTimestamp(purchase.subscription_cancelled_at);

  return {
    status: 200,
    body: {
      valid: true,
      planName: matchedPlan.label,
      priceLabel: matchedPlan.priceLabel,
      email: typeof purchase.email === 'string' ? purchase.email : null,
      cancelledButActive,
    },
  };
}
