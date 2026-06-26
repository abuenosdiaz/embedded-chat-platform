-- CreateTable
CREATE TABLE "WidgetConfig" (
    "id" TEXT NOT NULL,
    "botName" TEXT NOT NULL,
    "welcomeMsg" TEXT NOT NULL,
    "themeJson" JSONB NOT NULL DEFAULT '{}',
    "streaming" BOOLEAN NOT NULL DEFAULT true,
    "langflowId" TEXT NOT NULL,
    "systemPrompt" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "WidgetConfig_pkey" PRIMARY KEY ("id")
);
