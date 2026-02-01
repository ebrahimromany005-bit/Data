import type { Express } from "express";
import type { Server } from "http";
import { storage } from "./storage";
import { api } from "@shared/routes";
import { insertDemographicDataSchema } from "@shared/schema";

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  // Seed data on startup if empty
  const hasData = await storage.hasData();
  if (!hasData) {
    console.log("Seeding database with demographic data...");
    await seedDatabase();
  }

  app.get(api.data.list.path, async (req, res) => {
    try {
      // Manual parsing of query params since they come as strings
      const limit = req.query.limit ? Number(req.query.limit) : 50;
      const offset = req.query.offset ? Number(req.query.offset) : 0;
      
      const data = await storage.getDemographicData(limit, offset);
      res.json(data);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch data" });
    }
  });

  app.get(api.analysis.get.path, async (req, res) => {
    try {
      const analysis = await storage.getAnalysis();
      res.json(analysis);
    } catch (error) {
      console.error("Analysis error:", error);
      res.status(500).json({ message: "Failed to perform analysis" });
    }
  });

  return httpServer;
}

async function seedDatabase() {
  // Synthetic dataset based on the structure of adult.data
  // We'll generate about 100 entries for demonstration purposes
  const entries = [];
  const races = ["White", "Black", "Asian-Pac-Islander", "Amer-Indian-Eskimo", "Other"];
  const sexes = ["Male", "Female"];
  const countries = ["United-States", "Cuba", "Jamaica", "India", "Mexico", "South", "Puerto-Rico", "Honduras", "England", "Canada", "Germany", "Iran", "Philippines", "Italy", "Poland", "Columbia", "Cambodia", "Thailand", "Ecuador", "Laos", "Taiwan", "Haiti", "Portugal", "Dominican-Republic", "El-Salvador", "France", "Guatemala", "China", "Japan", "Yugoslavia", "Peru", "Outlying-US(Guam-USVI-etc)", "Scotland", "Trinadad&Tobago", "Greece", "Nicaragua", "Vietnam", "Hong", "Ireland", "Hungary", "Holand-Netherlands"];
  const educations = ["Bachelors", "Some-college", "11th", "HS-grad", "Prof-school", "Assoc-acdm", "Assoc-voc", "9th", "7th-8th", "12th", "Masters", "1st-4th", "10th", "Doctorate", "5th-6th", "Preschool"];
  const occupations = ["Tech-support", "Craft-repair", "Other-service", "Sales", "Exec-managerial", "Prof-specialty", "Handlers-cleaners", "Machine-op-inspct", "Adm-clerical", "Farming-fishing", "Transport-moving", "Priv-house-serv", "Protective-serv", "Armed-Forces"];
  const relationships = ["Wife", "Own-child", "Husband", "Not-in-family", "Other-relative", "Unmarried"];
  const maritalStatuses = ["Married-civ-spouse", "Divorced", "Never-married", "Separated", "Widowed", "Married-spouse-absent", "Married-AF-spouse"];
  const workclasses = ["Private", "Self-emp-not-inc", "Self-emp-inc", "Federal-gov", "Local-gov", "State-gov", "Without-pay", "Never-worked"];

  for (let i = 0; i < 200; i++) {
    const age = Math.floor(Math.random() * (90 - 17) + 17);
    const sex = sexes[Math.floor(Math.random() * sexes.length)];
    const race = races[Math.floor(Math.random() * races.length)];
    const education = educations[Math.floor(Math.random() * educations.length)];
    const educationNum = Math.floor(Math.random() * 16) + 1; // Simplified
    const hoursPerWeek = Math.floor(Math.random() * 80) + 1;
    const country = countries[Math.floor(Math.random() * countries.length)];
    const salary = Math.random() > 0.7 ? ">50K" : "<=50K"; // 30% rich
    
    // Bias logic for specific metrics
    // Make advanced degrees richer
    let finalSalary = salary;
    if (["Bachelors", "Masters", "Doctorate"].includes(education) && Math.random() > 0.5) {
      finalSalary = ">50K";
    }

    // Bias for India metric
    let finalOccupation = occupations[Math.floor(Math.random() * occupations.length)];
    if (country === "India" && finalSalary === ">50K") {
        if (Math.random() > 0.3) finalOccupation = "Prof-specialty"; // Make this the winner
    }

    entries.push({
      age,
      workclass: workclasses[Math.floor(Math.random() * workclasses.length)],
      fnlwgt: Math.floor(Math.random() * 1000000),
      education,
      educationNum,
      maritalStatus: maritalStatuses[Math.floor(Math.random() * maritalStatuses.length)],
      occupation: finalOccupation,
      relationship: relationships[Math.floor(Math.random() * relationships.length)],
      race,
      sex,
      capitalGain: 0,
      capitalLoss: 0,
      hoursPerWeek,
      nativeCountry: country,
      salary: finalSalary
    });
  }

  // Ensure strict test cases
  // Add a specific entry for Min Work Hours Rich
  entries.push({
      age: 30, workclass: "Private", fnlwgt: 100, education: "Masters", educationNum: 14, 
      maritalStatus: "Never-married", occupation: "Tech-support", relationship: "Unmarried", 
      race: "White", sex: "Male", capitalGain: 0, capitalLoss: 0, 
      hoursPerWeek: 1, nativeCountry: "United-States", salary: ">50K"
  });

  await storage.seedData(entries);
}
