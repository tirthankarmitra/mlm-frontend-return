import axios from '@/utils/axios';
import type { AxiosResponse } from 'axios';
import type {
  ApiResponse,
  PaginatedResponse,
  SpringPageResponse,
  LoginRequest,
  RegisterRequest,
  AuthResponse,
  Member,
  InvestmentRequest,
  InvestmentResponse,
  InvestmentApprovalResponse,
  InvestmentPackage,
  DashboardSummary,
  DirectCommission,
  PassiveCommission,
  InvestmentReturn,
  DownlineMember,
  PayoutBatch,
  PayoutBatchDetail,
} from '@/types';

// Helper function to transform Spring Boot pagination to frontend format
function transformSpringPage<T>(springPage: SpringPageResponse<T>): PaginatedResponse<T> {
  return {
    items: springPage.content,
    pagination: {
      total: springPage.totalElements,
      page: springPage.number,
      pageSize: springPage.size,
      totalPages: springPage.totalPages,
      hasNext: !springPage.last,
      hasPrevious: !springPage.first,
    },
  };
}

// ==================== AUTH APIs ====================
export const authApi = {
  login: (data: LoginRequest) =>
    axios.post<ApiResponse<AuthResponse>>('/auth/login', data),

  register: (data: RegisterRequest) =>
    axios.post<ApiResponse<AuthResponse>>('/auth/register', data),

  logout: () =>
    axios.post<ApiResponse<void>>('/auth/logout'),

  refreshToken: (refreshToken: string) =>
    axios.post<ApiResponse<{ accessToken: string; expiresIn: number }>>('/auth/refresh', {
      refreshToken,
    }),

  forgotPassword: (email: string) =>
    axios.post<ApiResponse<void>>('/auth/forgot-password', { email }),

  resetPassword: (token: string, newPassword: string) =>
    axios.post<ApiResponse<void>>('/auth/reset-password', { token, newPassword }),
};

// ==================== MEMBER APIs ====================
export const memberApi = {
  getMe: () =>
    axios.get<ApiResponse<Member>>('/members/me'),

  getMember: (memberId: string) =>
    axios.get<ApiResponse<Member>>(`/members/${memberId}`),

  registerMember: (data: RegisterRequest) =>
    axios.post<ApiResponse<AuthResponse>>('/auth/register', data),

  getAllMembers: async (params?: {
    page?: number;
    pageSize?: number;
    search?: string;
    memberType?: string;
    level?: number;
    status?: string;
    parentId?: string;
  }): Promise<AxiosResponse<ApiResponse<PaginatedResponse<Member>>>> => {
    const response = await axios.get<ApiResponse<SpringPageResponse<Member>>>('/members', { params });
    
    if (response.data.data) {
      return {
        ...response,
        data: {
          ...response.data,
          data: transformSpringPage(response.data.data),
        },
      } as unknown as AxiosResponse<ApiResponse<PaginatedResponse<Member>>>;
    }
    return response as unknown as AxiosResponse<ApiResponse<PaginatedResponse<Member>>>;
  },

  updateMember: (memberId: string, data: Partial<Member>) =>
    axios.put<ApiResponse<Member>>(`/members/${memberId}`, data),

  getDownline: (memberId: string, levels?: number) =>
    axios.get<ApiResponse<{
      member: Member;
      downline: DownlineMember[];
      summary: {
        totalMembers: number;
        activeMembers: number;
        totalInvestment: number;
        levelBreakdown: Record<string, number>;
      };
    }>>(`/members/${memberId}/downline`, {
      params: { levels },
    }),

  getUpline: (memberId: string) =>
    axios.get<ApiResponse<{
      upline: Array<{
        level: number;
        id: string;
        memberCode: string;
        name: string;
        memberType: string;
      }>;
    }>>(`/members/${memberId}/upline`),

  suspendMember: (memberId: string, reason: string, duration?: number) =>
    axios.post<ApiResponse<void>>(`/members/${memberId}/suspend`, {
      reason,
      duration,
    }),
};

// ==================== INVESTMENT APIs ====================
export const investmentApi = {
  getInvestmentPackages: () =>
    axios.get<ApiResponse<InvestmentPackage[]>>('/investment-packages'),

  createInvestment: (data: InvestmentRequest) =>
    axios.post<ApiResponse<InvestmentResponse>>('/investments', data),

  getAllInvestments: async (params?: {
    page?: number;
    size?: number;
    memberId?: string;
    status?: string;
    dateFrom?: string;
    dateTo?: string;
    sortBy?: string;
    direction?: 'ASC' | 'DESC';
  }): Promise<AxiosResponse<ApiResponse<PaginatedResponse<InvestmentResponse>>>> => {
    const response = await axios.get<ApiResponse<SpringPageResponse<InvestmentResponse>>>('/investments', {
      params,
    });
    
    // Transform Spring pagination to frontend format
    if (response.data.data) {
      return {
        ...response,
        data: {
          ...response.data,
          data: transformSpringPage(response.data.data),
        },
      } as unknown as AxiosResponse<ApiResponse<PaginatedResponse<InvestmentResponse>>>;
    }
    return response as unknown as AxiosResponse<ApiResponse<PaginatedResponse<InvestmentResponse>>>;
  },

  getInvestment: (investmentId: string) =>
    axios.get<ApiResponse<InvestmentResponse>>(`/investments/${investmentId}`),

  approveInvestment: (investmentId: string, notes?: string) =>
    axios.put<ApiResponse<InvestmentApprovalResponse>>(
      `/investments/${investmentId}/approve`,
      { notes }
    ),

  rejectInvestment: (investmentId: string, reason: string) =>
    axios.put<ApiResponse<void>>(`/investments/${investmentId}/reject`, {
      reason,
    }),
};

// ==================== COMMISSION APIs ====================
export const commissionApi = {
  getDirectCommissions: async (params?: {
    page?: number;
    size?: number;
    memberId?: string;
    memberCode?: string;
    status?: string;
    dateFrom?: string;
    dateTo?: string;
  }): Promise<AxiosResponse<ApiResponse<PaginatedResponse<DirectCommission>>>> => {
    const response = await axios.get<ApiResponse<SpringPageResponse<DirectCommission>>>('/commissions/direct', {
      params,
    });
    
    if (response.data.data) {
      return {
        ...response,
        data: {
          ...response.data,
          data: transformSpringPage(response.data.data),
        },
      } as unknown as AxiosResponse<ApiResponse<PaginatedResponse<DirectCommission>>>;
    }
    return response as unknown as AxiosResponse<ApiResponse<PaginatedResponse<DirectCommission>>>;
  },

  getPassiveCommissions: async (params?: {
    page?: number;
    size?: number;
    memberId?: string;
    memberCode?: string;
    status?: string;
    dateFrom?: string;
    dateTo?: string;
  }): Promise<AxiosResponse<ApiResponse<PaginatedResponse<PassiveCommission>>>> => {
    const response = await axios.get<ApiResponse<SpringPageResponse<PassiveCommission>>>('/commissions/passive', {
      params,
    });
    
    if (response.data.data) {
      return {
        ...response,
        data: {
          ...response.data,
          data: transformSpringPage(response.data.data),
        },
      } as unknown as AxiosResponse<ApiResponse<PaginatedResponse<PassiveCommission>>>;
    }
    return response as unknown as AxiosResponse<ApiResponse<PaginatedResponse<PassiveCommission>>>;
  },

  getInvestmentReturns: async (params?: {
    page?: number;
    size?: number;
    memberId?: string;
    memberCode?: string;
    status?: string;
  }): Promise<AxiosResponse<ApiResponse<PaginatedResponse<InvestmentReturn>>>> => {
    const response = await axios.get<ApiResponse<SpringPageResponse<InvestmentReturn>>>('/returns', {
      params,
    });
    
    if (response.data.data) {
      return {
        ...response,
        data: {
          ...response.data,
          data: transformSpringPage(response.data.data),
        },
      } as unknown as AxiosResponse<ApiResponse<PaginatedResponse<InvestmentReturn>>>;
    }
    return response as unknown as AxiosResponse<ApiResponse<PaginatedResponse<InvestmentReturn>>>;
  },
};

// ==================== PAYOUT APIs ====================
export const payoutApi = {
  getPayoutBatches: async (params?: {
    page?: number;
    size?: number;
    batchType?: string;
    dateFrom?: string;
    dateTo?: string;
    status?: string;
  }): Promise<AxiosResponse<ApiResponse<PaginatedResponse<PayoutBatch>>>> => {
    const response = await axios.get<ApiResponse<SpringPageResponse<PayoutBatch>>>('/payouts/batches', {
      params,
    });
    
    if (response.data.data) {
      return {
        ...response,
        data: {
          ...response.data,
          data: transformSpringPage(response.data.data),
        },
      } as unknown as AxiosResponse<ApiResponse<PaginatedResponse<PayoutBatch>>>;
    }
    return response as unknown as AxiosResponse<ApiResponse<PaginatedResponse<PayoutBatch>>>;
  },

  getBatchDetails: (batchId: string) =>
    axios.get<ApiResponse<PayoutBatchDetail>>(`/payouts/batches/${batchId}`),

  processBatch: (batchId: string) =>
    axios.post<ApiResponse<{
      batchId: string;
      status: string;
      totalAmount: number;
      totalRecords: number;
      successfulPayments: number;
      failedPayments: number;
      processedAt: string;
    }>>(`/payouts/batches/${batchId}/process`),

  confirmBatch: (batchId: string) =>
    axios.post<ApiResponse<{
      batchId: string;
      status: string;
      confirmedAt: string;
    }>>(`/payouts/batches/${batchId}/confirm`),

  getPayoutSchedule: () =>
    axios.get<ApiResponse<{
      weeklyPayouts: Array<{
        payoutDate: string;
        type: string;
        estimatedAmount: number;
        status: string;
      }>;
      monthlyPayouts: Array<{
        payoutDate: string;
        type: string;
        breakdown: {
          investmentReturns: number;
          passiveCommissions: number;
        };
        totalAmount: number;
        status: string;
      }>;
    }>>('/payouts/schedule'),
};

// ==================== DASHBOARD APIs ====================
export const dashboardApi = {
  getSummary: () =>
    axios.get<ApiResponse<DashboardSummary>>('/dashboard/summary'),

  getEarningsAnalytics: (params?: {
    period?: '7d' | '30d' | '90d' | '1y' | 'all';
    groupBy?: 'day' | 'week' | 'month';
  }) =>
    axios.get<ApiResponse<any>>('/analytics/earnings', { params }),

  getNetworkAnalytics: () =>
    axios.get<ApiResponse<any>>('/analytics/network'),
};

// ==================== REPORT APIs ====================
export const reportApi = {
  generateReport: (data: {
    reportType: string;
    format: 'PDF' | 'CSV';
    parameters: any;
  }) =>
    axios.post<ApiResponse<{
      reportId: string;
      downloadUrl: string;
      expiresAt: string;
    }>>('/reports/generate', data),

  downloadReport: (reportId: string) =>
    axios.get(`/reports/download/${reportId}`, {
      responseType: 'blob',
    }),
};

export default {
  auth: authApi,
  member: memberApi,
  investment: investmentApi,
  commission: commissionApi,
  payout: payoutApi,
  dashboard: dashboardApi,
  report: reportApi,
};

