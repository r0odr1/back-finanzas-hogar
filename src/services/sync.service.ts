import prisma from '../config/prisma';

interface SyncMovementData {
  externalId: string;
  householdId: string;
  memberName: string;
  accountName: string;
  categoryName?: string | null;
  type: 'EXPENSE' | 'INCOME';
  source: 'TELEGRAM' | 'EXCEL' | 'MIGRATION';
  amount: number;
  description: string;
  occurredAt: Date;
  deleted: boolean;
}

interface SyncMonthlyIncomeData {
  householdId: string;
  memberName: string;
  accountName: string;
  year: number;
  month: number;
  amount: number;
}

interface SyncMonthlyIncomeEntryData {
  externalId: string;
  householdId: string;
  memberName: string;
  accountName: string;
  amount: number;
  occurredAt: Date;
}

export const syncMovement = async (data: SyncMovementData) => {
  const memberName = data.memberName.trim();
  const accountName = data.accountName.trim();
  const categoryName = data.categoryName?.trim() || null;

  const [member, account, category] = await Promise.all([
    prisma.householdMember.findFirst({
      where: {
        householdId: data.householdId,
        displayName: {
          equals: memberName,
          mode: 'insensitive',
        },
        isActive: true,
      },
      select: {
        id: true,
      },
    }),

    prisma.account.findFirst({
      where: {
        householdId: data.householdId,
        name: {
          equals: accountName,
          mode: 'insensitive',
        },
        isActive: true,
      },
      select: {
        id: true,
      },
    }),

    categoryName
      ? prisma.category.findFirst({
          where: {
            householdId: data.householdId,
            name: {
              equals: categoryName,
              mode: 'insensitive',
            },
            isActive: true,
          },
          select: {
            id: true,
          },
        })
      : Promise.resolve(null),
  ]);

  if (!member) {
    throw new Error('MEMBER_NOT_FOUND');
  }

  if (!account) {
    throw new Error('ACCOUNT_NOT_FOUND');
  }

  if (categoryName && !category) {
    throw new Error('CATEGORY_NOT_FOUND');
  }

  const existingMovement = await prisma.movement.findUnique({
    where: {
      externalId: data.externalId,
    },
    select: {
      id: true,
      deletedAt: true,
    },
  });

  if (existingMovement) {
    return prisma.movement.update({
      where: {
        id: existingMovement.id,
      },
      data: {
        householdId: data.householdId,
        memberId: member.id,
        accountId: account.id,
        categoryId: category?.id || null,
        type: data.type,
        source: data.source,
        amount: data.amount,
        description: data.description.trim(),
        occurredAt: data.occurredAt,
        deletedAt: data.deleted ? existingMovement.deletedAt || new Date() : null,
      },
      select: {
        id: true,
        externalId: true,
        source: true,
        deletedAt: true,
      },
    });
  }

  return prisma.movement.create({
    data: {
      externalId: data.externalId,
      householdId: data.householdId,
      memberId: member.id,
      accountId: account.id,
      categoryId: category?.id || null,
      type: data.type,
      source: data.source,
      amount: data.amount,
      description: data.description.trim(),
      occurredAt: data.occurredAt,
      deletedAt: data.deleted ? new Date() : null,
    },
    select: {
      id: true,
      externalId: true,
      source: true,
      deletedAt: true,
    },
  });
};

export const syncMonthlyIncome = async (data: SyncMonthlyIncomeData) => {
  const memberName = data.memberName.trim();
  const accountName = data.accountName.trim();

  const [member, account] = await Promise.all([
    prisma.householdMember.findFirst({
      where: {
        householdId: data.householdId,
        displayName: {
          equals: memberName,
          mode: 'insensitive',
        },
        isActive: true,
      },
      select: {
        id: true,
      },
    }),

    prisma.account.findFirst({
      where: {
        householdId: data.householdId,
        name: {
          equals: accountName,
          mode: 'insensitive',
        },
        isActive: true,
      },
      select: {
        id: true,
      },
    }),
  ]);

  if (!member) {
    throw new Error('MEMBER_NOT_FOUND');
  }

  if (!account) {
    throw new Error('ACCOUNT_NOT_FOUND');
  }

  return prisma.monthlyIncome.upsert({
    where: {
      memberId_accountId_year_month: {
        memberId: member.id,
        accountId: account.id,
        year: data.year,
        month: data.month,
      },
    },
    create: {
      householdId: data.householdId,
      memberId: member.id,
      accountId: account.id,
      year: data.year,
      month: data.month,
      amount: data.amount,
    },
    update: {
      amount: data.amount,
    },
    select: {
      id: true,
      year: true,
      month: true,
      amount: true,
      member: {
        select: {
          displayName: true,
        },
      },
      account: {
        select: {
          name: true,
        },
      },
    },
  });
};

export const syncMonthlyIncomeEntry = async (data: SyncMonthlyIncomeEntryData) => {
  const memberName = data.memberName.trim();
  const accountName = data.accountName.trim();

  const [member, account] = await Promise.all([
    prisma.householdMember.findFirst({
      where: {
        householdId: data.householdId,
        displayName: {
          equals: memberName,
          mode: 'insensitive',
        },
        isActive: true,
      },
      select: {
        id: true,
      },
    }),

    prisma.account.findFirst({
      where: {
        householdId: data.householdId,
        name: {
          equals: accountName,
          mode: 'insensitive',
        },
        isActive: true,
      },
      select: {
        id: true,
      },
    }),
  ]);

  if (!member) {
    throw new Error('MEMBER_NOT_FOUND');
  }

  if (!account) {
    throw new Error('ACCOUNT_NOT_FOUND');
  }

  return prisma.monthlyIncomeEntry.upsert({
    where: {
      externalId: data.externalId,
    },
    create: {
      externalId: data.externalId,
      householdId: data.householdId,
      memberId: member.id,
      accountId: account.id,
      amount: data.amount,
      occurredAt: data.occurredAt,
      source: 'TELEGRAM',
    },
    update: {
      householdId: data.householdId,
      memberId: member.id,
      accountId: account.id,
      amount: data.amount,
      occurredAt: data.occurredAt,
      source: 'TELEGRAM',
    },
    select: {
      id: true,
      externalId: true,
      amount: true,
      occurredAt: true,
      source: true,
    },
  });
};