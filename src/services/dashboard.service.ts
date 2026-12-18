import prisma from '../config/prisma';

interface MonthlySummaryData {
  householdId: string;
  userId: string;
  year: number;
  month: number;
}

export const getMonthlySummary = async (data: MonthlySummaryData) => {
  const membership = await prisma.householdMember.findFirst({
    where: {
      householdId: data.householdId,
      userId: data.userId,
      isActive: true,
    },
    select: {
      id: true,
      displayName: true,
      household: {
        select: {
          id: true,
          name: true,
        },
      },
    },
  });

  if (!membership) {
    throw new Error('NOT_HOUSEHOLD_MEMBER');
  }

  const startDate = new Date(Date.UTC(data.year, data.month - 1, 1));
  const endDate = new Date(Date.UTC(data.year, data.month, 1));

  const [monthlyIncome, extraIncome, expenses, categoryExpenses] = await Promise.all([
    prisma.monthlyIncome.aggregate({
      where: {
        householdId: data.householdId,
        memberId: membership.id,
        year: data.year,
        month: data.month,
      },
      _sum: {
        amount: true,
      },
    }),

    prisma.movement.aggregate({
      where: {
        householdId: data.householdId,
        memberId: membership.id,
        type: 'INCOME',
        deletedAt: null,
        occurredAt: {
          gte: startDate,
          lt: endDate,
        },
      },
      _sum: {
        amount: true,
      },
    }),

    prisma.movement.aggregate({
      where: {
        householdId: data.householdId,
        memberId: membership.id,
        type: 'EXPENSE',
        deletedAt: null,
        occurredAt: {
          gte: startDate,
          lt: endDate,
        },
      },
      _sum: {
        amount: true,
      },
    }),

    prisma.movement.groupBy({
      by: ['categoryId'],
      where: {
        householdId: data.householdId,
        memberId: membership.id,
        type: 'EXPENSE',
        deletedAt: null,
        categoryId: {
          not: null,
        },
        occurredAt: {
          gte: startDate,
          lt: endDate,
        },
      },
      _sum: {
        amount: true,
      },
    }),
  ]);

  const categoryIds = categoryExpenses
  .map((item) => item.categoryId)
  .filter((categoryId): categoryId is string => Boolean(categoryId));

const categories = categoryIds.length > 0
  ? await prisma.category.findMany({
      where: {
        id: {
          in: categoryIds,
        },
        householdId: data.householdId,
      },
      select: {
        id: true,
        name: true,
      },
    })
  : [];

const categoryMap = new Map(
  categories.map((category) => [category.id, category.name]),
);

const topCategories = categoryExpenses
  .map((item) => ({
    id: item.categoryId as string,
    name: categoryMap.get(item.categoryId as string) ?? 'Sin categoría',
    total: Number(item._sum.amount ?? 0),
  }))
  .sort((a, b) => b.total - a.total)
  .slice(0, 5);

  const baseIncomeTotal = Number(monthlyIncome._sum.amount ?? 0);
  const extraIncomeTotal = Number(extraIncome._sum.amount ?? 0);
  const expenseTotal = Number(expenses._sum.amount ?? 0);

  const incomeTotal = baseIncomeTotal + extraIncomeTotal;
  const balanceTotal = incomeTotal - expenseTotal;

  const usagePercentage = incomeTotal > 0
    ? Number(((expenseTotal / incomeTotal) * 100).toFixed(2))
    : 0;

  const memberSummary = {
    id: membership.id,
    displayName: membership.displayName,
    income: {
      base: baseIncomeTotal,
      extra: extraIncomeTotal,
      total: incomeTotal,
    },
    expenses: {
      total: expenseTotal,
    },
    balance: {
      total: balanceTotal,
    },
  };

  return {
    household: membership.household,
    period: {
      year: data.year,
      month: data.month,
    },
    income: {
      base: baseIncomeTotal,
      extra: extraIncomeTotal,
      total: incomeTotal,
    },
    expenses: {
      total: expenseTotal,
    },
    balance: {
      total: balanceTotal,
    },
    usagePercentage,
    members: [memberSummary],
    topCategories,
  };
};