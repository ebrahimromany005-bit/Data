import { pgTable, text, serial, integer, varchar } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const demographicData = pgTable("demographic_data", {
  id: serial("id").primaryKey(),
  age: integer("age").notNull(),
  workclass: text("workclass").notNull(),
  fnlwgt: integer("fnlwgt").notNull(),
  education: text("education").notNull(),
  educationNum: integer("education_num").notNull(),
  maritalStatus: text("marital_status").notNull(),
  occupation: text("occupation").notNull(),
  relationship: text("relationship").notNull(),
  race: text("race").notNull(),
  sex: text("sex").notNull(),
  capitalGain: integer("capital_gain").notNull(),
  capitalLoss: integer("capital_loss").notNull(),
  hoursPerWeek: integer("hours_per_week").notNull(),
  nativeCountry: text("native_country").notNull(),
  salary: text("salary").notNull(), // ">50K" or "<=50K"
});

export const insertDemographicDataSchema = createInsertSchema(demographicData).omit({ id: true });

export type DemographicEntry = typeof demographicData.$inferSelect;
export type InsertDemographicEntry = z.infer<typeof insertDemographicDataSchema>;

export type AnalysisMetrics = {
  totalCount: number;
  raceCounts: Record<string, number>;
  averageAgeMen: number;
  percentageBachelors: number;
  percentageAdvancedEducationRich: number;
  percentageNonAdvancedEducationRich: number;
  minWorkHours: number;
  percentageMinWorkHoursRich: number;
  highestEarningCountry: string;
  highestEarningCountryPercentage: number;
  topOccupationIndiaRich: string;
};
