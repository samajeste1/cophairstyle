export interface UserProfile {
  userId: string;
  email: string;
  name: string;
  picture: string;
  authProvider: string;
  authProviderId: string;
  phoneNumber?: string;
  preferredLanguage?: string;
  address?: {
    street?: string;
    city?: string;
    postalCode?: string;
    country?: string;
  };
  preferences?: {
    notifications: boolean;
    newsletter: boolean;
  };
  createdAt: Date;
  updatedAt: Date;
  lastLoginAt: Date;
} 