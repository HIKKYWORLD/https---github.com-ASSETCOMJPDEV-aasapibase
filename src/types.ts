// ユーザー管理・ZENBU+会員一覧 共通
export interface UserItem {
  id: string;
  name: string;
  management?: string;
  heyaid?: string;
  heya_name?: string;
  startday?: string;
  type?: number;
  typetxt?: string;
  email?: string;
  delflag?: number;
  userid?: string;
  address?: string;
  kengen?: number;
}

// ZENBU+会員詳細
export interface MemberDetailItem {
  id: string;
  name: string;
  management: string;
  heyaid: string;
  heya_name: string;
  startday: string;
  type: number;
  typetxt: string;
  email: string;
  delflag: number;
}

// ユーザー詳細
export interface UserDetailItem {
  id: string;
  userid: string;
  name: string;
  address: string;
  kengen: number;
}

// 送信箱
export interface MessageItem {
  snum: number;
  clientCompany: string;
  order: { receivedAt: string };
  location: { building: string | null };
  status: { label: string };
  assignment: { registeredBy: string };
  reporting: { quotationMessage: string };
}
export interface OrderManagementResponse {
  total: number;
  items: OrderItem[];
}

export interface OrderItem {
  attentionLevel: string;
  contractId: string;
  taskId: string;
  clientCompany: string;
  order: {
    receivedAt: string;
    executionMonth: string;
    executionDeadline: string;
    quotationDate: string;
  };
  schedule: {
    plannedDate: string;
    statusBadge: string;
    cssClass: string;
  };
  management: {
    type: string;
    primeCategory: string;
    contractors: string[];
  };
  location: {
    building: string;
    unit: string;
    serviceLabel: string;
  };
  status: {
    code: number;
    label: string;
    progress: {
      percent: number;
      tone: string;
    };
  };
  assignment: {
    registeredBy: string;
    personInCharge: string;
  };
  billing: {
    amount: string;
    purchasePrice: string;
    grossProfit: string;
    grossMargin: string;
  };
  reporting: {
    quotationMessage: string;
    reportMessage: string;
    latestLink: string;
  };
  communication: {
    handoverNotes: string;
    officeMemo: string;
  };
  actions: {
    detailMode: number;
    formAction: string;
  };
}
