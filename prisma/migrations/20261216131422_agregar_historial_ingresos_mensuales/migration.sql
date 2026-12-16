-- CreateTable
CREATE TABLE "MonthlyIncomeEntry" (
    "id" TEXT NOT NULL,
    "externalId" TEXT NOT NULL,
    "householdId" TEXT NOT NULL,
    "memberId" TEXT NOT NULL,
    "accountId" TEXT NOT NULL,
    "amount" DECIMAL(14,2) NOT NULL,
    "occurredAt" TIMESTAMP(3) NOT NULL,
    "source" "MovementSource" NOT NULL DEFAULT 'TELEGRAM',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "MonthlyIncomeEntry_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "MonthlyIncomeEntry_externalId_key" ON "MonthlyIncomeEntry"("externalId");

-- CreateIndex
CREATE INDEX "MonthlyIncomeEntry_householdId_occurredAt_idx" ON "MonthlyIncomeEntry"("householdId", "occurredAt");

-- CreateIndex
CREATE INDEX "MonthlyIncomeEntry_memberId_occurredAt_idx" ON "MonthlyIncomeEntry"("memberId", "occurredAt");

-- CreateIndex
CREATE INDEX "MonthlyIncomeEntry_accountId_occurredAt_idx" ON "MonthlyIncomeEntry"("accountId", "occurredAt");

-- AddForeignKey
ALTER TABLE "MonthlyIncomeEntry" ADD CONSTRAINT "MonthlyIncomeEntry_householdId_fkey" FOREIGN KEY ("householdId") REFERENCES "Household"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "MonthlyIncomeEntry" ADD CONSTRAINT "MonthlyIncomeEntry_memberId_fkey" FOREIGN KEY ("memberId") REFERENCES "HouseholdMember"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "MonthlyIncomeEntry" ADD CONSTRAINT "MonthlyIncomeEntry_accountId_fkey" FOREIGN KEY ("accountId") REFERENCES "Account"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
