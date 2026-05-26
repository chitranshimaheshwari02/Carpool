const { createAndSendNotification } = require("./notificationService");

// In-memory timers. For production, prefer a persistent job queue.
const scheduledRideEvents = new Map();

const clearRideTimers = (rideId) => {
  const timers = scheduledRideEvents.get(String(rideId));
  if (!timers) return;
  timers.forEach((timerId) => clearTimeout(timerId));
  scheduledRideEvents.delete(String(rideId));
};

const registerTimer = (rideId, timerId) => {
  const key = String(rideId);
  const existing = scheduledRideEvents.get(key) || [];
  existing.push(timerId);
  scheduledRideEvents.set(key, existing);
};

const getUserIdStr = (userField) => {
  if (!userField) return null;
  if (typeof userField === "string") return userField;
  if (userField._id) return String(userField._id);
  if (userField.id) return String(userField.id);
  return String(userField);
};

const scheduleRideLifecycleNotifications = async (rideDoc) => {
  if (!rideDoc?.time || !rideDoc?.createdBy) return;

  clearRideTimers(rideDoc._id);

  const now = Date.now();
  const startAt = new Date(rideDoc.time).getTime();
  const reminderAt = startAt - 15 * 60 * 1000;
  const endAt = rideDoc.endTime
    ? new Date(rideDoc.endTime).getTime()
    : startAt + 60 * 60 * 1000;

  const recipients = [];
  const driverId = getUserIdStr(rideDoc.createdBy);
  if (driverId) recipients.push(driverId);

  if (rideDoc.requests && Array.isArray(rideDoc.requests)) {
    rideDoc.requests
      .filter((request) => request.status === "accepted")
      .forEach((request) => {
        const reqId = getUserIdStr(request.requester);
        if (reqId) recipients.push(reqId);
      });
  }

  const uniqueRecipients = [...new Set(recipients)];
  const MAX_TIMEOUT_MS = 2147483647; // 32-bit signed int max (24.8 days)

  if (reminderAt > now) {
    const delay = reminderAt - now;
    if (delay < MAX_TIMEOUT_MS) {
      const reminderTimer = setTimeout(async () => {
        try {
          await Promise.all(uniqueRecipients.map((userId) =>
            createAndSendNotification({
              userId,
              type: "ride_reminder",
              title: "Ride starts soon",
              message: `Your ride from ${rideDoc.fromLocation} to ${rideDoc.toLocation} starts in 15 minutes.`,
              meta: { rideId: rideDoc._id }
            })
          ));
        } catch (err) {
          console.error("[rideEventScheduler] Error in reminder timer callback:", err);
        }
      }, delay);
      registerTimer(rideDoc._id, reminderTimer);
    }
  }

  if (startAt > now) {
    const delay = startAt - now;
    if (delay < MAX_TIMEOUT_MS) {
      const startTimer = setTimeout(async () => {
        try {
          await Promise.all(uniqueRecipients.map((userId) =>
            createAndSendNotification({
              userId,
              type: "ride_started",
              title: "Ride started",
              message: `Your ride from ${rideDoc.fromLocation} to ${rideDoc.toLocation} has started.`,
              meta: { rideId: rideDoc._id }
            })
          ));
        } catch (err) {
          console.error("[rideEventScheduler] Error in start timer callback:", err);
        }
      }, delay);
      registerTimer(rideDoc._id, startTimer);
    }
  }

  if (endAt > now) {
    const delay = endAt - now;
    if (delay < MAX_TIMEOUT_MS) {
      const endTimer = setTimeout(async () => {
        try {
          await Promise.all(uniqueRecipients.map((userId) =>
            createAndSendNotification({
              userId,
              type: "ride_ended",
              title: "Ride ended",
              message: `Your ride from ${rideDoc.fromLocation} to ${rideDoc.toLocation} has ended.`,
              meta: { rideId: rideDoc._id }
            })
          ));
          clearRideTimers(rideDoc._id);
        } catch (err) {
          console.error("[rideEventScheduler] Error in end timer callback:", err);
        }
      }, delay);
      registerTimer(rideDoc._id, endTimer);
    }
  }
};

module.exports = {
  scheduleRideLifecycleNotifications,
  clearRideTimers
};
