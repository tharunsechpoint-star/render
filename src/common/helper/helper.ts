import { formatInTimeZone } from "date-fns-tz";
import { debounce } from "lodash";

export const byteToUnitConverter = (sizeBytes: number) => {
  const units = ["B", "KB", "MB", "GB", "TB", "PB"];
  if (sizeBytes === 0 || sizeBytes === null) return "0 B";
  let index = 0;
  while (sizeBytes >= 1024 && index < units.length - 1) {
    sizeBytes /= 1024;
    index++;
  }
  const formattedSize =
    sizeBytes % 1 === 0 ? sizeBytes.toFixed(0) : sizeBytes.toFixed(2);
  return `${formattedSize} ${units[index]}`;
};
export const bitToUnitConverter = (sizeBytes: number) => {
  const units = ["B", "Kb", "Mb", "Gb", "Tb", "Pb"];
  if (sizeBytes === 0) return "0 B";
  let index = 0;
  while (sizeBytes >= 1024 && index < units.length - 1) {
    sizeBytes /= 1024;
    index++;
  }
  return sizeBytes.toFixed(2) + " " + units[index];
};
export const numberToAbbreviation = (number: number) => {
  if (number === null) return "0";

  if (number < 1000) return number.toString();

  const units = ["K", "mn", "bn", "tn"];
  let index = 0;

  while (number >= 1000 && index < units.length) {
    number /= 1000;
    index++;
  }

  // Format the number to one decimal place and remove trailing zeros
  let formattedNumber = number
    .toFixed(2)
    .replace(/\.00$/, "")
    .replace(/(\.\d)0$/, "$1");

  return formattedNumber + " " + units[index > 0 ? index - 1 : index];
};

export const byteToUnitConverterGraph = (sizeBytes: number) => {
  const units = ["B", "KB", "MB", "GB", "TB", "PB"];
  if (sizeBytes === 0) return "0 B";
  let index = 0;
  while (sizeBytes >= 1024 && index < units.length - 1) {
    sizeBytes /= 1024;
    index++;
  }
  // Format the number and remove trailing ".00"
  const formattedSize = parseFloat(sizeBytes.toFixed(2)).toString();

  return `${formattedSize} ${units[index]}`;
};

export const byteToUnitConverterGraphPerSec = (value: number) => {
  const units = ["Bps", "Kbps", "Mbps", "Gbps", "Tbps"];
  if (value === 0) return "0 Bps";
  let convertedValue = value * 8;
  let unitIndex = 0;

  while (convertedValue >= 1024 && unitIndex < units.length - 1) {
    convertedValue /= 1024;
    unitIndex++;
  }

  return `${convertedValue.toFixed(2)} ${units[unitIndex]}`;
};

export const formatTimestamp = (timestamp: any, formatType: any) => {
  const date = new Date(timestamp);
  const optionsDate: any = { day: "2-digit", month: "short" };
  const optionsDateYear: any = {
    day: "2-digit",
    month: "short",
    year: "numeric",
  };
  const optionsMonthYear: any = { month: "short", year: "numeric" };
  const optionsYear: any = { year: "numeric" };
  const optionsTime: any = { hour: "2-digit", minute: "2-digit" };

  switch (formatType) {
    case "fullWithTime":
      return `${date.toLocaleDateString(
        undefined,
        optionsDate
      )} ${date.toLocaleTimeString(undefined, optionsTime)}`;
    case "time":
      return date.toLocaleTimeString(undefined, optionsTime);
    case "fullDate":
      return date.toLocaleDateString(undefined, optionsDateYear);
    case "date":
      return date.toLocaleDateString(undefined, optionsDate);
    case "monthYear":
      return date.toLocaleDateString(undefined, optionsMonthYear);
    case "year":
      return date.toLocaleDateString(undefined, optionsYear);
    default:
      return date.toLocaleDateString(undefined, optionsDate);
  }
};
export const getFormatType = (index: any, total: any, filter: any) => {
  if (filter <= 3) {
    return index === 0 || index === total - 1 ? "fullWithTime" : "time";
  }
  if (filter === 4) {
    return index === 0 || index === total - 1 ? "fullDate" : "date";
  }
  if (filter === 5 || filter === 6) {
    return index === 0 || index === total - 1 ? "monthYear" : "date";
  }
  if (filter === 7) {
    return index === 0 || index === total - 1 ? "year" : "year";
  }
  return "date";
};

export const getFormatTypeStorage = (index: any, total: any, filter: any) => {
  if (filter < 3) {
    return index === 0 || index === total - 1 ? "fullWithTime" : "time";
  }
  if (filter === 3) {
    return index === 0 || index === total - 1 ? "fullDate" : "date";
  }
  if (filter === 4) {
    return index === 0 || index === total - 1 ? "fullDate" : "date";
  }
  if (filter === 5) {
    return index === 0 || index === total - 1 ? "monthYear" : "date";
  }
  if (filter === 6) {
    return index === 0 || index === total - 1 ? "year" : "year";
  }
  if (filter === 7) {
    return index === 0 || index === total - 1 ? "year" : "year";
  }
  return "date";
};

export const calculateEpochStartTime = (filterTime: string) => {
  const now = Date.now();
  switch (filterTime) {
    case "Last 5 Minutes":
      return now - 5 * 60 * 1000;
    case "Last 1 Hour":
      return now - 60 * 60 * 1000;
    case "Last 3 Hours":
      return now - 3 * 60 * 60 * 1000;
    case "Last 6 Hours":
      return now - 6 * 60 * 60 * 1000;
    case "Last 12 Hours":
      return now - 12 * 60 * 60 * 1000;
    case "Last 24 Hours":
      return now - 24 * 60 * 60 * 1000;
    case "Last 7 days":
      return now - 7 * 24 * 60 * 60 * 1000;
    case "Last 14 days":
      return now - 14 * 24 * 60 * 60 * 1000;
    default:
      return now;
  }
};

export const calculateEpochStartTimeInSec = (filterTime: string) => {
  const now = Math.floor(Date.now() / 1000);
  const oneDay = 24 * 60 * 60;
  switch (filterTime) {
    case "Last Hour":
      return now - 60 * 60;
    case "Last 6 Hours":
      return now - 6 * 60 * 60;
    case "Last 12 Hours":
      return now - 12 * 60 * 60;
    case "Last 24 Hours":
      return now - 24 * 60 * 60;
    case "Last 48 Hours":
      return now - 48 * 60 * 60;
    case "Last Week":
      return now - oneDay * 7;
    case "Last Month":
      return now - oneDay * 30;
    case "Last 12 Months":
      return now - oneDay * 365;
    case "Last 5 Years":
      return now - oneDay * 365 * 5;
    default:
      return now;
  }
};

export function convertTimestampToReadable(timestamp: number): string {
  // Create a Date object
  const date = new Date(timestamp);
  console.log("datde: ", date, timestamp);
  // Extract components of the date
  const day = String(date.getDate()).padStart(2, "0");
  const month = String(date.getMonth() + 1).padStart(2, "0"); // Months are zero-indexed
  const year = String(date.getFullYear()).slice(2); // Get last two digits of the year
  const hours = String(date.getHours()).padStart(2, "0");
  const minutes = String(date.getMinutes()).padStart(2, "0");
  const seconds = String(date.getSeconds()).padStart(2, "0");

  const formattedDate = `${day}/${month}/${year} ${hours}:${minutes}:${seconds}`;

  // Format the date and time
  return formattedDate;
}

export function formatFullTimestamp(timestamp: any): any {
  if (!timestamp) return "-";

  const now = new Date(Number(timestamp));
  const day = String(now.getDate()).padStart(2, "0");
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const year = now.getFullYear();
  const hours = String(now.getHours()).padStart(2, "0");
  const minutes = String(now.getMinutes()).padStart(2, "0");
  const seconds = String(now.getSeconds()).padStart(2, "0");

  return `${day}/${month}/${year} ${hours}:${minutes}:${seconds}`;
}

export function formatTimestampDateAndTime(timestamp: any): any {
  if (!timestamp) return "-";

  const now = new Date(Number(timestamp));
  const day = String(now.getDate()).padStart(2, "0");
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const year = now.getFullYear();
  const hours = String(now.getHours()).padStart(2, "0");
  const minutes = String(now.getMinutes()).padStart(2, "0");
  const seconds = String(now.getSeconds()).padStart(2, "0");

  return {
    date: `${day}/${month}/${year}`,
    time: `${hours}:${minutes}:${seconds}`,
  };
}

// To get seconds
export function formatToSeconds(value: number): string {
  return `${value} ms`;
}

// Formatting time after converting into offset.
export function formatTimestampWithoutSeconds(timestamp: string) {
  const baseTime = new Date(timestamp).getTime();

  const adjustedTime =
    baseTime - new Date().getTimezoneOffset() * 60 * 1000 + 1000;

  const adjustedDate = new Date(adjustedTime);

  const year = adjustedDate.getFullYear();
  const month = String(adjustedDate.getMonth() + 1).padStart(2, "0");
  const day = String(adjustedDate.getDate()).padStart(2, "0");
  const hours = String(adjustedDate.getHours()).padStart(2, "0");
  const minutes = String(adjustedDate.getMinutes()).padStart(2, "0");

  return `${year}-${month}-${day} ${hours}:${minutes}`;
}

export const mapTimeFilterToAggregator = (filterTime: number) => {
  switch (filterTime) {
    case 0: // Last 5 min (minute)
    case 1: // Last 30 min (minute)
      return "30s";
    case 2: // Last 1 hour (minute)
      return "minute";
    case 3: // Last 24 hours (hour)
      return "hour";
    case 4: // Last week (day)
    case 5: // Last month (day)
      return "day";
    case 6: // Last 12 months (year)
      return "month";
    case 7: // Last 5 years (year)
      return "year";
    default:
      return "minute"; // Default to minute if no match
  }
};
export const getFormattedDate = (date: string) => {
    const parsedDate = new Date(date);
    if (isNaN(parsedDate.getTime())) {
      return date; // Return the original date string if it's invalid
    }
    const timeZone = Intl.DateTimeFormat().resolvedOptions().timeZone;
    const zonedDate = formatInTimeZone(
      parsedDate,
      timeZone,
      "dd MMM yyyy hh:mm a"
    );
    return zonedDate;
  };
  
  export const debouncedState = debounce(
    async (name: string, checkFn: (name: string) => void) => {
      checkFn(name);
    },
    500
  );