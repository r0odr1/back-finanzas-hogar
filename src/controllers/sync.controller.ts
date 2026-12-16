import { Request, Response } from 'express';
import { syncMonthlyIncome, syncMonthlyIncomeEntry, syncMovement } from '../services/sync.service';

export const movement = async (req: Request, res: Response) => {
  try {
    const {
      externalId,
      householdId,
      memberName,
      accountName,
      categoryName,
      type,
      source,
      amount,
      description,
      occurredAt,
      deleted,
    } = req.body;

    if (typeof externalId !== 'string' || !externalId.trim()) {
      return res.status(400).json({
        message: 'externalId inválido.',
      });
    }

    if (typeof householdId !== 'string' || !householdId) {
      return res.status(400).json({
        message: 'Hogar inválido.',
      });
    }

    if (typeof memberName !== 'string' || !memberName.trim()) {
      return res.status(400).json({
        message: 'Persona inválida.',
      });
    }

    if (typeof accountName !== 'string' || !accountName.trim()) {
      return res.status(400).json({
        message: 'Cuenta inválida.',
      });
    }

    if (categoryName !== undefined && categoryName !== null && typeof categoryName !== 'string') {
      return res.status(400).json({
        message: 'Categoría inválida.',
      });
    }

    if (type !== 'EXPENSE' && type !== 'INCOME') {
      return res.status(400).json({
        message: 'Tipo inválido.',
      });
    }

    if (source !== 'TELEGRAM' && source !== 'EXCEL' && source !== 'MIGRATION') {
      return res.status(400).json({
        message: 'Origen inválido.',
      });
    }

    const numericAmount = Number(amount);

    if (!Number.isFinite(numericAmount) || numericAmount <= 0) {
      return res.status(400).json({
        message: 'Valor inválido.',
      });
    }

    if (typeof description !== 'string' || !description.trim()) {
      return res.status(400).json({
        message: 'Descripción inválida.',
      });
    }

    const movementDate = new Date(occurredAt);

    if (!occurredAt || Number.isNaN(movementDate.getTime())) {
      return res.status(400).json({
        message: 'Fecha inválida.',
      });
    }

    const result = await syncMovement({
      externalId: externalId.trim(),
      householdId,
      memberName: memberName.trim(),
      accountName: accountName.trim(),
      categoryName: categoryName?.trim() || null,
      type,
      source,
      amount: numericAmount,
      description,
      occurredAt: movementDate,
      deleted: deleted === true,
    });

    return res.status(200).json({
      message: 'Movimiento sincronizado correctamente.',
      movement: result,
    });
  } catch (error) {
    if (error instanceof Error) {
      if (error.message === 'MEMBER_NOT_FOUND') {
        return res.status(400).json({
          message: 'No encontré la persona indicada dentro del hogar.',
        });
      }

      if (error.message === 'ACCOUNT_NOT_FOUND') {
        return res.status(400).json({
          message: 'No encontré la cuenta indicada dentro del hogar.',
        });
      }

      if (error.message === 'CATEGORY_NOT_FOUND') {
        return res.status(400).json({
          message: 'No encontré la categoría indicada dentro del hogar.',
        });
      }
    }

    console.error('Error sincronizando movimiento:', error);

    return res.status(500).json({
      message: 'Error interno del servidor.',
    });
  }
};

export const monthlyIncome = async (req: Request, res: Response) => {
  try {
    const {
      householdId,
      memberName,
      accountName,
      year,
      month,
      amount,
    } = req.body;

    if (typeof householdId !== 'string' || !householdId) {
      return res.status(400).json({
        message: 'Hogar inválido.',
      });
    }

    if (typeof memberName !== 'string' || !memberName.trim()) {
      return res.status(400).json({
        message: 'Persona inválida.',
      });
    }

    if (typeof accountName !== 'string' || !accountName.trim()) {
      return res.status(400).json({
        message: 'Cuenta inválida.',
      });
    }

    const numericYear = Number(year);
    const numericMonth = Number(month);
    const numericAmount = Number(amount);

    if (!Number.isInteger(numericYear) || numericYear < 2000 || numericYear > 2100) {
      return res.status(400).json({
        message: 'Año inválido.',
      });
    }

    if (!Number.isInteger(numericMonth) || numericMonth < 1 || numericMonth > 12) {
      return res.status(400).json({
        message: 'Mes inválido.',
      });
    }

    if (!Number.isFinite(numericAmount) || numericAmount < 0) {
      return res.status(400).json({
        message: 'Valor inválido.',
      });
    }

    const result = await syncMonthlyIncome({
      householdId,
      memberName: memberName.trim(),
      accountName: accountName.trim(),
      year: numericYear,
      month: numericMonth,
      amount: numericAmount,
    });

    return res.status(200).json({
      message: 'Ingreso mensual sincronizado correctamente.',
      monthlyIncome: {
        ...result,
        amount: Number(result.amount),
      },
    });
  } catch (error) {
    if (error instanceof Error) {
      if (error.message === 'MEMBER_NOT_FOUND') {
        return res.status(400).json({
          message: 'No encontré la persona indicada dentro del hogar.',
        });
      }

      if (error.message === 'ACCOUNT_NOT_FOUND') {
        return res.status(400).json({
          message: 'No encontré la cuenta indicada dentro del hogar.',
        });
      }
    }

    console.error('Error sincronizando ingreso mensual:', error);

    return res.status(500).json({
      message: 'Error interno del servidor.',
    });
  }
};

export const monthlyIncomeEntry = async (req: Request, res: Response) => {
  try {
    const {
      externalId,
      householdId,
      memberName,
      accountName,
      amount,
      occurredAt,
    } = req.body;

    if (typeof externalId !== 'string' || !externalId.trim()) {
      return res.status(400).json({
        message: 'externalId inválido.',
      });
    }

    if (typeof householdId !== 'string' || !householdId) {
      return res.status(400).json({
        message: 'Hogar inválido.',
      });
    }

    if (typeof memberName !== 'string' || !memberName.trim()) {
      return res.status(400).json({
        message: 'Persona inválida.',
      });
    }

    if (typeof accountName !== 'string' || !accountName.trim()) {
      return res.status(400).json({
        message: 'Cuenta inválida.',
      });
    }

    const numericAmount = Number(amount);

    if (!Number.isFinite(numericAmount) || numericAmount <= 0) {
      return res.status(400).json({
        message: 'Valor inválido.',
      });
    }

    const entryDate = new Date(occurredAt);

    if (!occurredAt || Number.isNaN(entryDate.getTime())) {
      return res.status(400).json({
        message: 'Fecha inválida.',
      });
    }

    const result = await syncMonthlyIncomeEntry({
      externalId: externalId.trim(),
      householdId,
      memberName: memberName.trim(),
      accountName: accountName.trim(),
      amount: numericAmount,
      occurredAt: entryDate,
    });

    return res.status(200).json({
      message: 'Ingreso mensual registrado en historial.',
      entry: {
        ...result,
        amount: Number(result.amount),
      },
    });
  } catch (error) {
    if (error instanceof Error) {
      if (error.message === 'MEMBER_NOT_FOUND') {
        return res.status(400).json({
          message: 'No encontré la persona indicada dentro del hogar.',
        });
      }

      if (error.message === 'ACCOUNT_NOT_FOUND') {
        return res.status(400).json({
          message: 'No encontré la cuenta indicada dentro del hogar.',
        });
      }
    }

    console.error('Error sincronizando historial de ingreso mensual:', error);

    return res.status(500).json({
      message: 'Error interno del servidor.',
    });
  }
};