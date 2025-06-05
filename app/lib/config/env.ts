export const config = {
  stripe: {
    secretKey: process.env.STRIPE_SECRET_KEY!,
    publicKey: process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY!,
    apiVersion: '2025-02-24.acacia' as const,
    webhookSecret: process.env.STRIPE_WEBHOOK_SECRET!,
  },
  auth: {
    google: {
      clientId: process.env.GOOGLE_CLIENT_ID!,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET!,
    },
    nextAuth: {
      secret: process.env.NEXTAUTH_SECRET!,
      url: process.env.NEXTAUTH_URL!,
    }
  },
  mongodb: {
    uri: process.env.MONGODB_URI!,
  },
  email: {
    serverUser: process.env.EMAIL_SERVER_USER!,
    serverPassword: process.env.EMAIL_SERVER_PASSWORD!,
    from: process.env.EMAIL_FROM!,
  }
};

// Validation des variables requises
Object.entries(config).forEach(([key, value]) => {
  Object.entries(value).forEach(([subKey, subValue]) => {
    if (!subValue) {
      throw new Error(`Missing environment variable: ${key}.${subKey}`);
    }
  });
}); 