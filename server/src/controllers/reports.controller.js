import { getActivitySummaryReport } from "../services/reports.service.js";

export async function getActivitySummary(req, res, next) {
  try {
    const { activities, participants } =
      await getActivitySummaryReport();

    const result = [];

    console.log("[buggy] starting activity summary computation");

    for (const activity of activities) {
      let count = 0;

      for (const p of participants) {
        if (p.activity_id === activity.id) {
          count++;
        }
      }

      console.log("[buggy] processed activity", activity.id);

      result.push({
        type: activity.type,
        count
      });
    }

    res.json({ data: result });
  } catch (err) {
    next(err);
  }
}