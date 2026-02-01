import { db } from "./db";
import { demographicData, type AnalysisMetrics, type InsertDemographicEntry, type DemographicEntry } from "@shared/schema";
import { eq, sql, and, desc, count, avg } from "drizzle-orm";

export interface IStorage {
  getDemographicData(limit: number, offset: number): Promise<{ items: DemographicEntry[], total: number }>;
  getAnalysis(): Promise<AnalysisMetrics>;
  seedData(data: InsertDemographicEntry[]): Promise<void>;
  hasData(): Promise<boolean>;
}

export class DatabaseStorage implements IStorage {
  async getDemographicData(limit: number, offset: number): Promise<{ items: DemographicEntry[], total: number }> {
    const items = await db.select().from(demographicData).limit(limit).offset(offset);
    const [totalResult] = await db.select({ count: count() }).from(demographicData);
    return { items, total: totalResult.count };
  }

  async hasData(): Promise<boolean> {
    const [result] = await db.select({ count: count() }).from(demographicData);
    return result.count > 0;
  }

  async seedData(data: InsertDemographicEntry[]): Promise<void> {
    if (data.length === 0) return;
    await db.insert(demographicData).values(data);
  }

  async getAnalysis(): Promise<AnalysisMetrics> {
    // 1. Race counts
    const raceData = await db
      .select({ race: demographicData.race, count: count() })
      .from(demographicData)
      .groupBy(demographicData.race);
    
    const raceCounts: Record<string, number> = {};
    raceData.forEach(r => raceCounts[r.race!] = r.count);

    // 2. Average age of men
    const [avgAgeMen] = await db
      .select({ value: avg(demographicData.age) })
      .from(demographicData)
      .where(eq(demographicData.sex, 'Male'));

    // 3. Percentage Bachelors
    const [total] = await db.select({ value: count() }).from(demographicData);
    const [bachelors] = await db.select({ value: count() }).from(demographicData).where(eq(demographicData.education, 'Bachelors'));
    const percentageBachelors = (bachelors.value / total.value) * 100;

    // 4. Advanced education rich
    // Bachelors, Masters, Doctorate
    const advancedEdu = ['Bachelors', 'Masters', 'Doctorate'];
    const [advancedTotal] = await db.select({ value: count() }).from(demographicData)
      .where(sql`${demographicData.education} IN ${advancedEdu}`);
    
    const [advancedRich] = await db.select({ value: count() }).from(demographicData)
      .where(and(
        sql`${demographicData.education} IN ${advancedEdu}`,
        eq(demographicData.salary, '>50K')
      ));
    
    const percentageAdvancedEducationRich = advancedTotal.value > 0 ? (advancedRich.value / advancedTotal.value) * 100 : 0;

    // 5. Non-advanced education rich
    const [nonAdvancedTotal] = await db.select({ value: count() }).from(demographicData)
      .where(sql`${demographicData.education} NOT IN ${advancedEdu}`);

    const [nonAdvancedRich] = await db.select({ value: count() }).from(demographicData)
      .where(and(
        sql`${demographicData.education} NOT IN ${advancedEdu}`,
        eq(demographicData.salary, '>50K')
      ));
      
    const percentageNonAdvancedEducationRich = nonAdvancedTotal.value > 0 ? (nonAdvancedRich.value / nonAdvancedTotal.value) * 100 : 0;

    // 6. Min work hours
    const [minHoursResult] = await db
      .select({ value: sql<number>`MIN(${demographicData.hoursPerWeek})` })
      .from(demographicData);
    const minWorkHours = minHoursResult.value;

    // 7. Percentage min work hours rich
    const [minWorkersTotal] = await db.select({ value: count() }).from(demographicData)
      .where(eq(demographicData.hoursPerWeek, minWorkHours));
    
    const [minWorkersRich] = await db.select({ value: count() }).from(demographicData)
      .where(and(
        eq(demographicData.hoursPerWeek, minWorkHours),
        eq(demographicData.salary, '>50K')
      ));
    
    const percentageMinWorkHoursRich = minWorkersTotal.value > 0 ? (minWorkersRich.value / minWorkersTotal.value) * 100 : 0;

    // 8. Highest earning country
    // Get total count per country, and >50K count per country
    // Calculate percentage for each, sort by percentage DESC
    const countryStats = await db.execute(sql`
      SELECT 
        native_country,
        COUNT(*) as total,
        SUM(CASE WHEN salary = '>50K' THEN 1 ELSE 0 END) as rich_count
      FROM demographic_data
      GROUP BY native_country
    `);

    let highestEarningCountry = "Unknown";
    let highestEarningCountryPercentage = 0;

    for (const row of countryStats.rows) {
      const total = Number(row.total);
      const rich = Number(row.rich_count);
      if (total > 0) {
        const pct = (rich / total) * 100;
        if (pct > highestEarningCountryPercentage) {
          highestEarningCountryPercentage = pct;
          highestEarningCountry = String(row.native_country);
        }
      }
    }

    // 9. Top occupation India rich
    const [topOcc] = await db
      .select({ occupation: demographicData.occupation, count: count() })
      .from(demographicData)
      .where(and(
        eq(demographicData.nativeCountry, 'India'),
        eq(demographicData.salary, '>50K')
      ))
      .groupBy(demographicData.occupation)
      .orderBy(desc(count()))
      .limit(1);

    const topOccupationIndiaRich = topOcc ? String(topOcc.occupation) : "None";

    return {
      totalCount: total.value,
      raceCounts,
      averageAgeMen: Number(avgAgeMen?.value || 0),
      percentageBachelors,
      percentageAdvancedEducationRich,
      percentageNonAdvancedEducationRich,
      minWorkHours: Number(minWorkHours),
      percentageMinWorkHoursRich,
      highestEarningCountry,
      highestEarningCountryPercentage,
      topOccupationIndiaRich
    };
  }
}

export const storage = new DatabaseStorage();
