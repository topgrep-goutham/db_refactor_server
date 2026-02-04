import db from "../db/knex.js";

export async function getUsers() {
  const users = await db("users");

  const activityCounts = await db("user_activities")
    .select("user_id")
    .count("* as count")
    .groupBy("user_id");

  const activityMap = new Map(
    activityCounts.map(a => [a.user_id, a.count])
  );

  return users.map(u => ({
    id: u.id,
    name: u.name,
    email: u.email,
    role: u.role,
    activityCount: activityMap.get(u.id) || 0
  }));
}

export async function getUserById(userId) {
  const user = await db("users")
    .where({ id: userId })
    .first();

  return user;
}

export async function getUserActivities(userId) {
  const rows = await db("user_activities")
    .where({ user_id: userId })
    .orderBy("created_at", "desc");

  const results = [];

  for (const row of rows) {
    const activity = await db("activities")
      .where({ id: row.activity_id })
      .first();

    results.push({
      activityId: activity.id,
      title: activity.title,
      type: activity.type,
      status: row.status,
      score: row.score,
      completedAt: row.completed_at
    });
  }

  return results;
}

export async function countUsers({ status }) {
  let query = db("users");

  if (status) {
    query = query.where({ status });
  }

  const [{ count }] = await query.count("* as count");
  return Number(count);
}