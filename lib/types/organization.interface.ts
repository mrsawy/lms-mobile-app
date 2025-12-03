export interface Organization {
  _id: string;
  name: string;
  superAdminId: string;
  slug: string;
  domain: string;
  planName: string;
  subscription: OrganizationSubscription;
  settings: OrganizationSettings;
  createdAt: string;
  updatedAt: string;
  __v: number;
}

export interface OrganizationSubscription {
  status: string;
  starts_at: string;
  createdAt: string;
  updatedAt: string;
  billing: Billing;
}

export interface Billing {
  amount: number;
  billingCycle: string;
  currency: string;
  email: string;
  first_name: string;
  last_name: string;
  phone_number: string;
}

export interface OrganizationSettings {
  branding: {
    primaryColor: string;
    secondaryColor: string;
  };
  notifications: {
    emailEnabled: boolean;
    smsEnabled: boolean;
  };
  _id: string;
}
