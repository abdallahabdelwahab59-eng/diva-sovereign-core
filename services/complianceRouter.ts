/**
 * DIVA Core Platform - Strict Compliance & Payment Routing Engine
 * 
 * Target Architecture Rules:
 * 1. Hardcoded payment routing based on product classification and dual-use status.
 * 2. Absolute prohibition of direct gateway checkout (Stripe/PayPal) for military/radar assets.
 * 3. Enforced KYC, End-User Certificate (EUC), and SWIFT bank transfer for sensitive items.
 * 4. Geofencing and sanctioned-jurisdiction checks to prevent legal liability.
 */

export interface ProductCatalogItem {
  id: string;
  name: string;
  category: 'COMMERCIAL_SAAS' | 'CYBER_SECURITY_MODULE' | 'DEFENSE_RADAR';
  isDualUse: boolean;
  exportRestriction: 'NONE' | 'EU_DUAL_USE' | 'ITAR_WASSENAAR';
  basePriceUSD: number;
}

export interface PaymentRoutingPolicy {
  productId: string;
  allowedPaymentMethods: Array<'STRIPE' | 'PAYPAL' | 'BANK_SWIFT_TRANSFER' | 'LETTER_OF_CREDIT'>;
  requiresEUC: boolean;
  requiresKYC: boolean;
  requiresManualApproval: boolean;
  autoProvisioningAllowed: boolean;
  checkoutType: 'DIRECT_CHECKOUT' | 'REQUEST_OFFICIAL_QUOTE';
}

export interface BuyerContext {
  countryCode: string;
  isSanctionedRegion: boolean;
  isVerifiedEntity: boolean;
}

export class ComplianceRouter {
  // List of sanctioned regions for automated geofencing/blocking
  private static readonly SANCTIONED_COUNTRIES = ['CU', 'IR', 'KP', 'SY'];

  /**
   * Resolves the exact payment policy and restrictions for a given product
   */
  public static resolvePaymentPolicy(
    product: ProductCatalogItem,
    buyer: BuyerContext
  ): PaymentRoutingPolicy {
    // 1. Geofencing Hard-Stop: Immediately block if buyer is in a sanctioned region
    if (this.SANCTIONED_COUNTRIES.includes(buyer.countryCode.toUpperCase()) || buyer.isSanctionedRegion) {
      throw new Error(`SECURITY_ALERT: Operations prohibited in sanctioned jurisdiction (${buyer.countryCode}).`);
    }

    // 2. Strict Military & Radar Policy (ITAR / Wassenaar items)
    if (product.category === 'DEFENSE_RADAR' || product.exportRestriction === 'ITAR_WASSENAAR') {
      return {
        productId: product.id,
        allowedPaymentMethods: ['BANK_SWIFT_TRANSFER', 'LETTER_OF_CREDIT'],
        requiresEUC: true,
        requiresKYC: true,
        requiresManualApproval: true,
        autoProvisioningAllowed: false,
        checkoutType: 'REQUEST_OFFICIAL_QUOTE'
      };
    }

    // 3. High-Spec Cybersecurity & Dual-Use Policy (EU Regulations)
    if (product.isDualUse || product.exportRestriction === 'EU_DUAL_USE') {
      return {
        productId: product.id,
        allowedPaymentMethods: ['BANK_SWIFT_TRANSFER', 'LETTER_OF_CREDIT'],
        requiresEUC: true,
        requiresKYC: true,
        requiresManualApproval: true,
        autoProvisioningAllowed: false,
        checkoutType: 'REQUEST_OFFICIAL_QUOTE'
      };
    }

    // 4. Standard Commercial Products Policy (Unrestricted Enterprise SaaS)
    return {
      productId: product.id,
      allowedPaymentMethods: ['STRIPE', 'PAYPAL', 'BANK_SWIFT_TRANSFER'],
      requiresEUC: false,
      requiresKYC: false,
      requiresManualApproval: false,
      autoProvisioningAllowed: true,
      checkoutType: 'DIRECT_CHECKOUT'
    };
  }

  /**
   * Validates if a specific payment gateway call is permitted before execution
   */
  public static validateGatewayAccess(
    product: ProductCatalogItem,
    buyer: BuyerContext,
    gateway: 'STRIPE' | 'PAYPAL'
  ): boolean {
    const policy = this.resolvePaymentPolicy(product, buyer);

    if (!policy.allowedPaymentMethods.includes(gateway)) {
      console.error(`[COMPLIANCE_VIOLATION] Attempted to use ${gateway} for restricted product: ${product.id}`);
      return false;
    }

    return true;
  }
}
