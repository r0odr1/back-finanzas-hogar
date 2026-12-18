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

  const [
    monthlyIncome,
    extraIncome,
    expenses,
    categoryExpenses,
    members,
  ] = await Promise.all([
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

    prisma.householdMember.findMany({
      where: {
        householdId: data.householdId,
        isActive: true,
      },
      select: {
        id: true,
        displayName: true,
      },
      orderBy: {
        createdAt: 'asc',
      },
    }),
  ]);

  const categoryIds = categoryExpenses
    .map((item) => item.categoryId)
    .filter((categoryId): categoryId is string => Boolean(categoryId));

  const categories =
    categoryIds.length > 0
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
      name:
        categoryMap.get(item.categoryId as string) ??
        'Sin categoría',
      total: Number(item._sum.amount ?? 0),
    }))
    .sort((a, b) => b.total - a.total)
    .slice(0, 5);

  const baseIncomeTotal = Number(monthlyIncome._sum.amount ?? 0);
  const extraIncomeTotal = Number(extraIncome._sum.amount ?? 0);
  const expenseTotal = Number(expenses._sum.amount ?? 0);

  const incomeTotal = baseIncomeTotal + extraIncomeTotal;
  const balanceTotal = incomeTotal - expenseTotal;

  const usagePercentage =
    incomeTotal > 0
      ? Number(((expenseTotal / incomeTotal) * 100).toFixed(2))
      : 0;

  const membersSummary = await Promise.all(
    members.map(async (member) => {
      const [
        memberMonthlyIncome,
        memberExtraIncome,
        memberExpenses,
      ] = await Promise.all([
        prisma.monthlyIncome.aggregate({
          where: {
            householdId: data.householdId,
            memberId: member.id,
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
            memberId: member.id,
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
            memberId: member.id,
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
      ]);

      const memberBaseIncome = Number(
        memberMonthlyIncome._sum.amount ?? 0,
      );

      const memberExtraIncomeTotal = Number(
        memberExtraIncome._sum.amount ?? 0,
      );

      const memberExpenseTotal = Number(
        memberExpenses._sum.amount ?? 0,
      );

      const memberIncomeTotal =
        memberBaseIncome + memberExtraIncomeTotal;

      const memberBalanceTotal =
        memberIncomeTotal - memberExpenseTotal;

      return {
        id: member.id,
        displayName: member.displayName,
        isCurrentUser: member.id === membership.id,
        income: {
          base: memberBaseIncome,
          extra: memberExtraIncomeTotal,
          total: memberIncomeTotal,
        },
        expenses: {
          total: memberExpenseTotal,
        },
        balance: {
          total: memberBalanceTotal,
        },
      };
    }),
  );

  const householdIncomeTotal = membersSummary.reduce(
    (total, member) => total + member.income.total, 0,
  );

  const householdExpenseTotal = membersSummary.reduce(
    (total, member) => total + member.expenses.total, 0,
  );

  const householdBalanceTotal =
    householdIncomeTotal - householdExpenseTotal;

  return {
    household: membership.household,

    period: {
      year: data.year,
      month: data.month,
    },

    currentMember: {
      id: membership.id,
      displayName: membership.displayName,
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

    members: membersSummary,

    householdSummary: {
      income: {
        total: householdIncomeTotal,
      },
      expenses: {
        total: householdExpenseTotal,
      },
      balance: {
        total: householdBalanceTotal,
      },
    },

    topCategories,
  };
};