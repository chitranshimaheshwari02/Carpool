
const dayNameToNumber = {
  "Sunday": 0, "Monday": 1, "Tuesday": 2, "Wednesday": 3, "Thursday": 4, "Friday": 5, "Saturday": 6
};

function getNextDayOfWeek(date, dayOfWeek) {
  const resultDate = new Date(date.getTime());
  resultDate.setDate(date.getDate() + (7 + dayOfWeek - date.getDay()) % 7);
  return resultDate;
}

const now = new Date("2026-05-06T10:00:00Z"); // Wednesday
const rideTime = new Date("2026-05-06T10:00:00Z"); // Wednesday
const recurringDays = ["Wednesday", "Monday", "Friday"];
const numWeeks = 4;

const ridesToCreate = [];

for (let week = 0; week < numWeeks; week++) {
  for (const dayName of recurringDays) {
    const dayNum = dayNameToNumber[dayName];
    if (dayNum !== undefined) {
      let nextDate = getNextDayOfWeek(rideTime, dayNum);
      nextDate.setDate(nextDate.getDate() + (week * 7));
      nextDate.setHours(rideTime.getHours(), rideTime.getMinutes(), 0, 0);

      if (nextDate >= new Date(now.getTime() - 60000)) {
        ridesToCreate.push(nextDate.toISOString());
      }
    }
  }
}

console.log("Generated Rides:", ridesToCreate.sort());
