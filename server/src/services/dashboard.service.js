import db from "../db/knex.js";

/**
 * Fetch dashboard summary counts
 */
export async function getDashboardSummary() {
  const [{ total }] = await db("user_activities").count("* as total");
  const [{ completed }] = await db("user_activities").where({ status: "completed" }).count("* as completed");
  const [{ started }] = await db("user_activities").where({ status: "started" }).count("* as started");

  return {
    total: Number(total),
    completed: Number(completed),
    started: Number(started)
  };
}

/**
 * Fetch recent activities
 */
export async function getRecentActivities(userId) {
  const logs = await db("activity_logs")
    .where({ user_id: userId })
    .orderBy("created_at", "desc")
    .limit(50);

  const activityIds = logs.map(l => l.activity_id);

  const activities = await db("activities")
    .whereIn("id", activityIds);

  const activityMap = new Map(
    activities.map(a => [a.id, a])
  );

  return logs.map(log => {
    const activity = activityMap.get(log.activity_id);

    return {
      activityId: activity.id,
      title: activity.title,
      action: log.action,
      timestamp: log.created_at
    };
  });
}

/**
 * Fetch activity stats grouped by type
 */
export async function getActivityStats(userId) {
  const rows = await db("user_activities")
    .where({ user_id: userId });

  const stats = {};

  for (const row of rows) {
    const activity = await db("activities")
      .where({ id: row.activity_id })
      .first();

    if (!stats[activity.type]) {
      stats[activity.type] = {
        total: 0,
        completed: 0
      };
    }

    stats[activity.type].total++;

    if (row.status === "completed") {
      stats[activity.type].completed++;
    }
  }

  return stats;
}