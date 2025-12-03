import { Organization } from './organization.interface';
import { IWallet } from './wallet.interface';


export interface AuthResponse {
  access_token: string;
  user: User;
}

export interface User {
  _id: string;
  organizationId: string;
  username: string;
  email: string;
  phone: string;
  firstName: string;
  lastName: string;
  profile: UserProfile;
  status: string;
  walletId: string;
  preferredCurrency: string;
  createdAt: string;
  updatedAt: string;
  __v: number;
  organization: Organization;
  wallet: IWallet;
  role: string | null;
  id: string;
}

export interface UserProfile {
  avatar: string;
  dateOfBirth: string;
  address: Address;
  bio: string;
}

export interface Address {
  city: string;
  state: string;
  zipCode: string;
  country: string;
}

export interface IUser extends User {}
