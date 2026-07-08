const notifications = [
  {
    id: "n-1001",
    userId: "student-001",
    title: "Placement drive opens tomorrow",
    message: "Register for the TCS aptitude round before 9:00 AM tomorrow.",
    category: "Placement",
    priority: "high",
    createdAt: "2026-07-08T08:10:00.000Z",
    read: false,
  },
  {
    id: "n-1002",
    userId: "student-001",
    title: "Result published for Data Structures",
    message: "Your latest evaluation result has been published in the portal.",
    category: "Result",
    priority: "medium",
    createdAt: "2026-07-08T06:35:00.000Z",
    read: false,
  },
  {
    id: "n-1003",
    userId: "student-001",
    title: "Campus coding club meetup",
    message: "Join the team briefing in Seminar Hall A at 5:30 PM today.",
    category: "Event",
    priority: "medium",
    createdAt: "2026-07-07T17:45:00.000Z",
    read: true,
  },
  {
    id: "n-1004",
    userId: "student-001",
    title: "Attendance shortage warning",
    message: "You are below the minimum attendance threshold for two subjects.",
    category: "Alert",
    priority: "high",
    createdAt: "2026-07-07T14:25:00.000Z",
    read: false,
  },
  {
    id: "n-1005",
    userId: "student-001",
    title: "Hackathon team registration",
    message: "The smart campus hackathon registration closes this Friday.",
    category: "Event",
    priority: "low",
    createdAt: "2026-07-06T09:15:00.000Z",
    read: true,
  },
];

const loggedInUser = {
  id: "student-001",
  name: "Haridev",
  role: "Student",
  department: "Computer Science and Engineering",
  semester: "VI Semester",
  email: "haridev@example.com",
};

function getUserNotifications(userId = loggedInUser.id) {
  return notifications.filter((notification) => notification.userId === userId);
}

function normalizeFilter(filter) {
  return String(filter || "all").toLowerCase();
}

function sortByNewest(items) {
  return [...items].sort((left, right) => new Date(right.createdAt) - new Date(left.createdAt));
}

function paginate(items, page = 1, pageSize = 4) {
  const safePage = Math.max(1, Number(page) || 1);
  const safePageSize = Math.max(1, Number(pageSize) || 4);
  const total = items.length;
  const totalPages = Math.max(1, Math.ceil(total / safePageSize));
  const startIndex = (safePage - 1) * safePageSize;

  return {
    items: items.slice(startIndex, startIndex + safePageSize),
    page: safePage,
    pageSize: safePageSize,
    total,
    totalPages,
  };
}

export function getSession() {
  const userNotifications = getUserNotifications();

  return {
    user: loggedInUser,
    unreadCount: userNotifications.filter((notification) => !notification.read).length,
    totalNotifications: userNotifications.length,
    lastSignedInAt: "2026-07-08T08:15:00.000Z",
  };
}

export function getNotifications({ filter = "all", page = 1, pageSize = 4, userId } = {}) {
  const userNotifications = getUserNotifications(userId);
  const filterValue = normalizeFilter(filter);

  const filtered = userNotifications.filter((notification) => {
    if (filterValue === "all") {
      return true;
    }

    if (filterValue === "unread") {
      return !notification.read;
    }

    return notification.category.toLowerCase() === filterValue;
  });

  const ordered = sortByNewest(filtered);
  const paginated = paginate(ordered, page, pageSize);
  const unreadCount = userNotifications.filter((notification) => !notification.read).length;

  return {
    notifications: paginated.items,
    pagination: {
      page: paginated.page,
      pageSize: paginated.pageSize,
      total: paginated.total,
      totalPages: paginated.totalPages,
    },
    summary: {
      unreadCount,
      totalCount: userNotifications.length,
      categories: {
        Placement: userNotifications.filter((notification) => notification.category === "Placement").length,
        Result: userNotifications.filter((notification) => notification.category === "Result").length,
        Event: userNotifications.filter((notification) => notification.category === "Event").length,
      },
    },
  };
}

export function markNotificationAsRead(id, userId = loggedInUser.id) {
  const notification = notifications.find((item) => item.id === id && item.userId === userId);

  if (!notification) {
    return null;
  }

  notification.read = true;
  return notification;
}