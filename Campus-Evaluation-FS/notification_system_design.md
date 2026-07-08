# Notification System Design

## Stage 1

### What the notification platform must support
The notification experience should show logged-in users only their own alerts and let them act on those alerts quickly.

Core actions:
1. Load the current user profile and unread count after login.
2. Fetch a paginated notification feed for the signed-in user.
3. Filter notifications by type and read status.
4. Mark one notification as read.
5. Mark all visible notifications as read.
6. Receive new notifications in real time.

### REST API design
Use predictable versioned endpoints under `/api/v1`.
Use plural resource names, JSON request/response bodies, and `Bearer` authentication.

Common request headers:

```http
Authorization: Bearer <access-token>
Accept: application/json
Content-Type: application/json
X-Request-Id: <client-generated-id>
```

Common response headers:

```http
Content-Type: application/json; charset=utf-8
Cache-Control: no-store
X-Request-Id: <echoed-request-id>
```

### Endpoint 1: Get logged-in user summary
`GET /api/v1/me/notifications/summary`

Purpose: return the profile card data and unread counters for the dashboard.

Request example:

```http
GET /api/v1/me/notifications/summary HTTP/1.1
Authorization: Bearer <access-token>
Accept: application/json
```

Response example:

```http
200 OK
```

```json
{
  "user": {
    "id": "usr_2001",
    "name": "Dev",
    "role": "student",
    "department": "Computer Science and Engineering",
    "semester": "VI Semester"
  },
  "summary": {
    "totalCount": 24,
    "unreadCount": 5,
    "categories": {
      "placement": 9,
      "result": 7,
      "event": 6,
      "alert": 2
    }
  },
  "lastSignedInAt": "2026-07-08T08:15:00Z"
}
```

### Endpoint 2: List notifications for the dashboard
`GET /api/v1/me/notifications`

Query parameters:

```http
page=1&pageSize=10&status=unread&category=placement&sort=-createdAt
```

Response example:

```json
{
  "items": [
    {
      "id": "ntf_1001",
      "title": "Placement drive opens tomorrow",
      "message": "Register before 9:00 AM tomorrow.",
      "category": "placement",
      "priority": "high",
      "status": "unread",
      "createdAt": "2026-07-08T08:10:00Z",
      "readAt": null
    }
  ],
  "page": 1,
  "pageSize": 10,
  "totalItems": 24,
  "totalPages": 3
}
```

### Endpoint 3: Get one notification
`GET /api/v1/me/notifications/{notificationId}`

Purpose: support details view or deep links.

Response example:

```json
{
  "id": "ntf_1001",
  "title": "Placement drive opens tomorrow",
  "message": "Register before 9:00 AM tomorrow.",
  "category": "placement",
  "priority": "high",
  "status": "unread",
  "createdAt": "2026-07-08T08:10:00Z",
  "readAt": null,
  "metadata": {
    "driveId": "drive_9102"
  }
}
```

### Endpoint 4: Mark one notification as read
`PATCH /api/v1/me/notifications/{notificationId}`

Request body:

```json
{
  "status": "read"
}
```

Response example:

```json
{
  "id": "ntf_1001",
  "status": "read",
  "readAt": "2026-07-08T08:20:12Z"
}
```

### Endpoint 5: Mark all visible notifications as read
`PATCH /api/v1/me/notifications/read-all`

Optional body:

```json
{
  "category": "placement"
}
```

Response example:

```json
{
  "updatedCount": 9,
  "status": "ok"
}
```

### Endpoint 6: Create notifications from admin or automation
`POST /api/v1/notifications`

Request body:

```json
{
  "target": {
    "type": "user",
    "userId": "usr_2001"
  },
  "title": "Result published for Data Structures",
  "message": "Your latest evaluation result has been published.",
  "category": "result",
  "priority": "medium",
  "deliveryMode": "push"
}
```

Response example:

```json
{
  "id": "ntf_1002",
  "status": "queued",
  "deliveryMode": "push"
}
```

### Real-time notification design
Use Server-Sent Events for live updates because the browser mainly needs server-to-client pushes.

Live stream endpoint:

`GET /api/v1/me/notifications/stream`

Stream headers:

```http
Accept: text/event-stream
Cache-Control: no-cache
Authorization: Bearer <access-token>
```

Event format:

```http
event: notification
data: {"id":"ntf_1003","title":"New event posted","category":"event"}
```

Fallback: if SSE is unavailable, poll `GET /api/v1/me/notifications?since=<timestamp>` every 30 seconds.

### Recommended frontend structure
The UI should be split into:

```text
notifications page
  - profile/header summary
  - unread counters
  - category filters
  - paginated notification list
  - mark-as-read actions
  - live update listener
```

### Error response shape

```json
{
  "error": {
    "code": "NOT_FOUND",
    "message": "Notification not found",
    "details": {
      "notificationId": "ntf_9999"
    }
  }
}
```

## Stage 2

### Persistent storage choice
Use MongoDB as the primary store.

Why MongoDB fits:
1. Notification payloads are flexible and can vary by category, source, and action type.
2. The feed is mostly read by user, status, category, and time, which fits document indexes well.
3. The dashboard can be denormalized so the frontend does not need joins.
4. Read/unread tracking, user preferences, and delivery metadata can live in separate collections without a rigid schema.

### Proposed MongoDB collections

#### users
```json
{
  "_id": "usr_2001",
  "email": "haridev@example.com",
  "fullName": "Haridev",
  "role": "student",
  "department": "Computer Science and Engineering",
  "semester": "VI Semester",
  "createdAt": "2026-07-08T08:00:00Z",
  "updatedAt": "2026-07-08T08:00:00Z"
}
```

#### notifications
```json
{
  "_id": "ntf_1001",
  "title": "Placement drive opens tomorrow",
  "message": "Register before 9:00 AM tomorrow.",
  "category": "placement",
  "priority": "high",
  "source": {
    "type": "system",
    "refId": "drive_9102"
  },
  "createdBy": "usr_admin1",
  "createdAt": "2026-07-08T08:10:00Z",
  "updatedAt": "2026-07-08T08:10:00Z"
}
```

#### notification_recipients
```json
{
  "_id": "nr_9001",
  "notificationId": "ntf_1001",
  "userId": "usr_2001",
  "status": "unread",
  "deliveryMode": "in_app",
  "deliveredAt": "2026-07-08T08:10:05Z",
  "readAt": null,
  "archivedAt": null,
  "labels": ["placement", "urgent"]
}
```

#### notification_preferences
```json
{
  "_id": "pref_2001",
  "userId": "usr_2001",
  "inAppEnabled": true,
  "emailEnabled": true,
  "smsEnabled": false,
  "quietHours": {
    "start": "22:00",
    "end": "07:00"
  },
  "categoryRules": {
    "placement": true,
    "result": true,
    "event": true,
    "alert": true
  },
  "updatedAt": "2026-07-08T08:00:00Z"
}
```

#### notification_events
```json
{
  "_id": "nev_3001",
  "notificationId": "ntf_1001",
  "userId": "usr_2001",
  "eventType": "delivered",
  "payload": {
    "channel": "in_app"
  },
  "createdAt": "2026-07-08T08:10:05Z"
}
```

### MongoDB schema validation
Use collection validators to keep documents consistent while still allowing flexible fields.

```javascript
db.createCollection("notification_recipients", {
  validator: {
    $jsonSchema: {
      bsonType: "object",
      required: ["notificationId", "userId", "status", "deliveryMode", "deliveredAt"],
      properties: {
        notificationId: { bsonType: "string" },
        userId: { bsonType: "string" },
        status: { enum: ["unread", "read", "archived"] },
        deliveryMode: { enum: ["in_app", "email", "sms", "push"] },
        deliveredAt: { bsonType: "date" },
        readAt: { bsonType: ["date", "null"] },
        archivedAt: { bsonType: ["date", "null"] }
      }
    }
  }
});
```

### Indexes
```javascript
db.notification_recipients.createIndex({ userId: 1, status: 1, deliveredAt: -1 });
db.notification_recipients.createIndex({ userId: 1, deliveredAt: -1, _id: -1 });
db.notification_recipients.createIndex({ notificationId: 1, userId: 1 }, { unique: true });
db.notifications.createIndex({ category: 1, createdAt: -1 });
db.notification_events.createIndex({ userId: 1, createdAt: -1 });
db.notification_preferences.createIndex({ userId: 1 }, { unique: true });
```

### MongoDB queries mapped to Stage 1 APIs

#### 1. Dashboard summary
```javascript
db.users.aggregate([
  { $match: { _id: "usr_2001" } },
  {
    $lookup: {
      from: "notification_recipients",
      localField: "_id",
      foreignField: "userId",
      as: "recipientDocs"
    }
  },
  {
    $project: {
      fullName: 1,
      role: 1,
      department: 1,
      semester: 1,
      totalCount: { $size: "$recipientDocs" },
      unreadCount: {
        $size: {
          $filter: {
            input: "$recipientDocs",
            as: "item",
            cond: { $eq: ["$$item.status", "unread"] }
          }
        }
      },
      lastNotificationAt: { $max: "$recipientDocs.deliveredAt" }
    }
  }
]);
```

#### 2. Paginated list with filter
```javascript
db.notification_recipients.aggregate([
  { $match: { userId: "usr_2001", status: "unread" } },
  {
    $lookup: {
      from: "notifications",
      localField: "notificationId",
      foreignField: "_id",
      as: "notification"
    }
  },
  { $unwind: "$notification" },
  { $match: { "notification.category": "placement" } },
  { $sort: { deliveredAt: -1, _id: -1 } },
  { $skip: 0 },
  { $limit: 10 },
  {
    $project: {
      _id: "$notification._id",
      title: "$notification.title",
      message: "$notification.message",
      category: "$notification.category",
      priority: "$notification.priority",
      status: 1,
      deliveredAt: 1,
      readAt: 1
    }
  }
]);
```

#### 3. Count total items for pagination
```javascript
db.notification_recipients.countDocuments({
  userId: "usr_2001",
  status: "unread"
});
```

#### 4. Mark one notification as read
```javascript
db.notification_recipients.updateOne(
  { userId: "usr_2001", notificationId: "ntf_1001", status: { $ne: "read" } },
  { $set: { status: "read", readAt: new Date() } }
);
```

#### 5. Mark all visible notifications as read
```javascript
db.notification_recipients.updateMany(
  { userId: "usr_2001", status: "unread", notificationId: { $in: ["ntf_1001", "ntf_1002"] } },
  { $set: { status: "read", readAt: new Date() } }
);
```

#### 6. Create notification and fan out to recipients
```javascript
const notification = db.notifications.insertOne({
  _id: "ntf_1002",
  title: "Result published for Data Structures",
  message: "Your latest evaluation result has been published.",
  category: "result",
  priority: "medium",
  source: { type: "system", refId: "result_551" },
  createdBy: "usr_admin1",
  createdAt: new Date(),
  updatedAt: new Date()
});

db.notification_recipients.insertMany([
  {
    _id: "nr_9002",
    notificationId: "ntf_1002",
    userId: "usr_2001",
    status: "unread",
    deliveryMode: "in_app",
    deliveredAt: new Date(),
    readAt: null,
    archivedAt: null
  }
]);
```

#### 7. Live delivery event
```javascript
db.notification_events.insertOne({
  _id: "nev_3002",
  notificationId: "ntf_1002",
  userId: "usr_2001",
  eventType: "delivered",
  payload: { channel: "in_app" },
  createdAt: new Date()
});
```

### Problems as data volume increases
1. Repeated `$lookup` joins can become expensive at high volume.
2. Unread counts can slow down if they are computed from scratch on every request.
3. Offset-based paging becomes slower as the feed grows.
4. Fan-out writes for large notifications can become heavy.
5. Old notifications can bloat the active feed.

### How to solve them
1. Keep the recipient document denormalized so the list API can avoid expensive joins when possible.
2. Use compound indexes on `userId`, `status`, and `deliveredAt`.
3. Switch from offset pagination to cursor pagination using `deliveredAt` and `_id`.
4. Cache unread counts in Redis or in a small `user_notification_stats` collection.
5. Use background workers or a queue for bulk fan-out writes.
6. Add a TTL/archive policy for notifications older than the retention period.

### Recommended scaling approach
Use MongoDB as the source of truth, Redis for unread-count and hot-feed caching, and a queue worker for real-time fan-out. This keeps the Stage 1 API contract unchanged while making the system easier to scale and simpler to evolve.