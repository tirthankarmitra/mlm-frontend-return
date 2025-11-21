// User and Auth Types
export type UserRole = 'ADMIN' | 'BDU' | 'IBU' | 'SUBSCRIBER';
export type UserStatus = 'ACTIVE' | 'INACTIVE' | 'SUSPENDED' | 'DELETED';
export type MemberType = 'ADMIN' | 'BDU' | 'IBU' | 'SUBSCRIBER';
export type ApprovalStatus = 'PENDING' | 'APPROVED' | 'REJECTED' | 'CANCELLED';
export type PaymentStatus = 'PENDING' | 'SCHEDULED' | 'PAID' | 'FAILED';

export interface User {
  id: string;
  email: string;
  role: UserRole;
  memberId: string;
  memberCode: string;
  memberType: MemberType;
  level: number;
  status: UserStatus;
  firstName?: string;
  lastName?: string;
}

export interface AuthResponse {
  token: string;
  type: string;
  accessToken: string | null;
  refreshToken: string | null;
  expiresIn: number;
  user: User;
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface RegisterRequest {
  email: string;
  password: string;
  firstName: string;
  lastName: string;
  phone: string;
  dateOfBirth: string;
  address?: string;
  city?: string;
  state?: string;
  country?: string;
  postalCode?: string;
  memberType: MemberType;
  parentMemberCode: string;
  kycDocumentBase64?: string;
  bankAccountName?: string;
  bankAccountNumber?: string;
  bankName?: string;
  bankRoutingNumber?: string;
}

// Member Types
export interface Member {
  id: string;
  memberCode: string;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  memberType: MemberType;
  level: number;
  status: UserStatus;
  activationDate?: string;
  kycVerified: boolean;
  parent?: {
    id: string;
    memberCode: string;
    name: string;
  };
  bankDetails?: {
    accountName: string;
    accountNumber: string;
    bankName: string;
  };
  createdAt: string;
}

// Investment Types
export interface InvestmentPackage {
  id: string;
  name: string;
  amount: number;
  monthlyReturnRate: number;
  durationMonths: number;
  isActive: boolean;
  description?: string;
}

export interface InvestmentRequest {
  packageId: string; // Required: must select from available packages
  memberId?: string; // Optional: for admins to create investments on behalf of other members (deprecated, use memberCode)
  memberCode?: string; // Optional: for admins to create investments on behalf of other members
  amount: number; // Required: must match the selected package amount exactly
  paymentMethod: string;
  paymentReference: string;
  paymentProofBase64?: string;
  notes?: string;
}

export interface InvestmentResponse {
  id: string;
  member?: {
    id: string;
    memberCode: string;
    name: string;
    level?: number;
    memberType?: MemberType;
  };
  package?: {
    id: string;
    name: string;
    monthlyReturnRate: number;
    durationMonths: number;
  };
  investmentPackage?: {
    id: string;
    name: string;
    monthlyReturnRate: number;
    durationMonths: number;
  } | null;
  amount: number;
  investmentDate: string;
  approvalStatus: ApprovalStatus;
  approvedAt?: string;
  approvedBy?: {
    id?: string;
    name: string | null;
    email?: string;
  };
  paymentMethod: string;
  paymentReference: string;
  paymentProofUrl?: string | null;
  isFirstInvestment: boolean;
  expectedMonthlyReturn: number;
  totalExpectedReturn: number;
  rejectionReason?: string | null;
  notes?: string | null;
  payoutSchedule?: any | null;
  createdAt: string;
  updatedAt?: string;
}

export interface InvestmentApprovalResponse {
  investmentId: string;
  approvalStatus: ApprovalStatus;
  memberActivated: boolean;
  directCommissionsCalculated: boolean;
  payoutScheduleGenerated: boolean;
  summary: {
    totalDirectCommissions: number;
    beneficiariesCount: number;
    monthlyReturns: number;
    totalReturns: number;
  };
}

// Commission Types
export interface DirectCommission {
  id: string;
  investment: {
    id: string;
    amount: number;
    investor: string;
  };
  beneficiary?: {
    id: string;
    memberCode: string;
    name?: string;
  };
  commissionType: string;
  percentage: number;
  amount: number;
  calculatedAt: string;
  paymentStatus: PaymentStatus;
  payoutBatch?: {
    id: string;
    batchDate: string;
  };
  paidAt?: string;
}

export interface PassiveCommission {
  id: string;
  investment: {
    id: string;
    amount: number;
    investor: string;
  };
  beneficiary?: {
    id: string;
    memberCode: string;
    name?: string;
  };
  uplineLevel: number;
  percentage: number;
  amount: number;
  monthNumber: number;
  dueDate: string;
  paymentStatus: PaymentStatus;
  paidAt?: string;
}

export interface InvestmentReturn {
  id: string;
  investment: {
    id: string;
    amount: number;
    investmentDate: string;
  };
  member?: {
    id: string;
    memberCode: string;
    name?: string;
  };
  beneficiary?: {
    id: string;
    memberCode: string;
    name?: string;
  }; // Deprecated: use member instead
  monthNumber: number;
  amount: number;
  dueDate: string;
  paymentStatus: PaymentStatus;
  paidAt?: string;
}

// Dashboard Types
export interface DashboardSummary {
  member: {
    memberCode: string;
    name: string;
    level: number;
    status: UserStatus;
  };
  investments: {
    totalInvested: number;
    activeInvestments: number;
    totalReturned: number;
    pendingReturns: number;
  };
  earnings: {
    directCommissions: {
      paid: number;
      pending: number;
    };
    passiveCommissions: {
      paid: number;
      pending: number;
    };
    investmentReturns: {
      paid: number;
      pending: number;
    };
    totalEarnings: number;
    totalPending: number;
  };
  network: {
    directReferrals: number;
    totalDownline: number;
    activeMembers: number;
    teamInvestment: number;
  };
  nextPayouts: Array<{
    date: string;
    type: string;
    amount: number;
  }>;
}

// Downline Types
export interface DownlineMember {
  id: string;
  memberCode: string;
  name: string;
  memberType: MemberType;
  level: number;
  status: UserStatus;
  directChildren: number;
  totalDownline: number;
  totalInvestment: number;
  activationDate?: string;
}

// API Response Types
export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  message?: string;
  error?: {
    code: string;
    message: string;
    details?: any;
  };
  timestamp: string;
}

export interface PaginatedResponse<T> {
  items: T[];
  pagination: {
    total: number;
    page: number;
    pageSize: number;
    totalPages: number;
    hasNext: boolean;
    hasPrevious: boolean;
  };
}

// Spring Boot Paginated Response (from backend)
export interface SpringPageResponse<T> {
  content: T[];
  pageable: {
    pageNumber: number;
    pageSize: number;
    sort: any;
    offset: number;
    paged: boolean;
    unpaged: boolean;
  };
  last: boolean;
  totalPages: number;
  totalElements: number;
  first: boolean;
  size: number;
  number: number;
  sort: any;
  numberOfElements: number;
  empty: boolean;
}

// Payout Types
export interface PayoutBatch {
  id: string;
  batchType: 'WEEKLY_DIRECT' | 'MONTHLY_RETURNS_PASSIVE' | 'DAILY_INVESTMENT_RETURNS';
  batchDate: string;
  periodStart: string;
  periodEnd: string;
  totalAmount: number;
  totalRecords: number;
  status: string;
  processedAt?: string;
  confirmedAt?: string;
  confirmedBy?: {
    id: string;
    name: string;
    email?: string;
  };
}

export interface PayoutBatchDetail extends PayoutBatch {
  successfulPayments?: number;
  failedPayments?: number;
  payments?: Array<{
    id: string;
    memberCode: string;
    memberName: string;
    amount: number;
    status: 'SUCCESS' | 'FAILED' | 'PENDING';
    errorMessage?: string;
  }>;
}

