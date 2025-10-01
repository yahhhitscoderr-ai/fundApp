
export type Student = {
  name: string;
  id: string;
  amount?: number;
  timestamp?: number;
};

export type Transaction = {
  id: string;
  studentName: string;
  studentId: string;
  amount: number;
  date: string;
  treasurerName: string;
};
