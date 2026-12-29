export interface AllowedProduct {
  id: string;
  label: string;
  isSubscription: boolean;
  maxUses: number;
}

export const ALLOWED_PRODUCTS: readonly AllowedProduct[] = [
  {
    id: 'g3pYZsYMlW3L_fzQonz9RA==',
    label: 'Workout Log',
    isSubscription: false,
    maxUses: 3,
  },
  {
    id: 'Pf_gKi4l-4WOXY_g7O4lnQ==',
    label: 'All 5 Apps Monthly',
    isSubscription: true,
    maxUses: 18,
  },
  {
    id: 'dZWTbmLNHnCwENImfaXOdA==',
    label: 'All-Access Monthly',
    isSubscription: true,
    maxUses: 21,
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
  uses?: number;
  purchase?: GumroadPurchase;
  message?: string;
}

export type LicenseCheckResult =
  | {
      status: 200;
      body: {
        valid: true;
        planName: string;
        isSubscription: boolean;
        email: string | null;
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
  licenseKey: string,
  incrementUsesCount: boolean
): Promise<{ httpStatus: number; data: GumroadVerifyResponse }> {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), GUMROAD_TIMEOUT_MS);

  try {
    const body = new URLSearchParams({
      product_id: productId,
      license_key: licenseKey,
      increment_uses_count: incrementUsesCount ? 'true' : 'false',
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

    const parsed = (await response.json()) as GumroadVerifyResponse;
    return { httpStatus: response.status, data: parsed };
  } finally {
    clearTimeout(timeoutId);
  }
}

function isNonEmptyValue(value: unknown): boolean {
  return value !== null && value !== undefined && String(value).trim() !== '';
}

export async function verifyGumroadLicense(
  rawLicenseKey: unknown,
  rawIsActivation: unknown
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

  const isActivation = rawIsActivation === true;

  let matchedProduct: AllowedProduct | null = null;
  let matchedData: GumroadVerifyResponse | null = null;

  for (const product of ALLOWED_PRODUCTS) {
    try {
      const { data } = await callGumroadVerify(product.id, licenseKey, false);
      if (data && data.success === true) {
        matchedProduct = product;
        matchedData = data;
        break;
      }
    } catch {
      return {
        status: 503,
        body: {
          valid: false,
          reason:
            'Unable to reach Gumroad license verification right now. Please try again in a moment.',
        },
      };
    }
  }

  if (!matchedProduct || !matchedData) {
    return {
      status: 403,
      body: {
        valid: false,
        reason:
          'Invalid license key. Please double-check the key from your Gumroad receipt email.',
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
        reason: 'This license key has been refunded and can no longer be used.',
      },
    };
  }

  if (purchase.chargebacked === true) {
    return {
      status: 403,
      body: {
        valid: false,
        reason: 'This license key has a chargeback and can no longer be used.',
      },
    };
  }

  if (matchedProduct.isSubscription) {
    if (isNonEmptyValue(purchase.subscription_failed_at)) {
      return {
        status: 403,
        body: {
          valid: false,
          reason:
            'Your subscription payment failed. Please update your billing details on Gumroad to restore access.',
        },
      };
    }

    if (isNonEmptyValue(purchase.subscription_ended_at)) {
      const endedMs = new Date(String(purchase.subscription_ended_at)).getTime();
      if (Number.isFinite(endedMs) && endedMs <= Date.now()) {
        return {
          status: 403,
          body: {
            valid: false,
            reason:
              'Your subscription has ended. Please renew on Gumroad to continue using Maloxie.',
          },
        };
      }
    }
  }

  if (typeof matchedData.uses === 'number') {
    const exceeded = isActivation
      ? matchedData.uses >= matchedProduct.maxUses
      : matchedData.uses > matchedProduct.maxUses;

    if (exceeded) {
      return {
        status: 403,
        body: {
          valid: false,
          reason: 'Activation limit reached for this license key.',
        },
      };
    }
  }

  if (isActivation) {
    try {
      const { data: activationData } = await callGumroadVerify(
        matchedProduct.id,
        licenseKey,
        true
      );
      if (!activationData || activationData.success !== true) {
        return {
          status: 403,
          body: {
            valid: false,
            reason: 'Could not activate this license key. Please contact support.',
          },
        };
      }
    } catch {
      return {
        status: 503,
        body: {
          valid: false,
          reason:
            'Unable to complete license activation right now. Please try again in a moment.',
        },
      };
    }
  }

  return {
    status: 200,
    body: {
      valid: true,
      planName: matchedProduct.label,
      isSubscription: matchedProduct.isSubscription,
      email: typeof purchase.email === 'string' ? purchase.email : null,
    },
  };
}
